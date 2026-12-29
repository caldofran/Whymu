import os
import RealityKit
import simd
import SwiftUI
import UIKit

struct AtlasScene: UIViewRepresentable {
    @Binding var state: AtlasState
    let onReady: () -> Void
    let onFailure: () -> Void

    func makeUIView(context: Context) -> AtlasViewport {
        let view = AtlasViewport()
        view.configure($state)
        view.load(onReady: onReady, onFailure: onFailure)
        return view
    }

    func updateUIView(_ uiView: AtlasViewport, context: Context) {
        uiView.configure($state)
    }

    static func dismantleUIView(_ uiView: AtlasViewport, coordinator: ()) {
        uiView.cancelLoad()
    }
}

@MainActor
final class AtlasViewport: UIView, UIGestureRecognizerDelegate {
    private let renderer = ARView(frame: .zero, cameraMode: .nonAR, automaticallyConfigureSession: false)
    private let anchor = AnchorEntity(world: .zero)
    private let camera = PerspectiveCamera()
    private let key = DirectionalLight()
    private let fill = DirectionalLight()
    private let rim = DirectionalLight()
    private var loadTask: Task<Void, Never>?
    private var state: Binding<AtlasState>?
    private var appliedState: AtlasState?
    private var parts: [String: AtlasScenePart] = [:]
    private var highlight: (id: String, entity: ModelEntity)?
    private var atlasBounds = BoundingBox.empty
    private var fittedPanExtent = SIMD2<Float>.zero
    private var pinchCenter: SIMD2<Float>?
    private lazy var pinchGesture = UIPinchGestureRecognizer(target: self, action: #selector(zoom(_:)))
    private let logger = Logger(subsystem: Bundle.main.bundleIdentifier ?? "AnatomyLab2", category: "AtlasScene")

    init() {
        super.init(frame: .zero)
        clipsToBounds = true
        let backdrop = UIColor(red: 16 / 255, green: 36 / 255, blue: 58 / 255, alpha: 1)
        backgroundColor = backdrop
        accessibilityElementsHidden = true
        renderer.environment.background = .color(backdrop)
        renderer.renderOptions.formUnion([.disableCameraGrain, .disableMotionBlur, .disableDepthOfField,
                                           .disableGroundingShadows])
        renderer.isUserInteractionEnabled = false
        addSubview(renderer)

        camera.camera = .init(near: 0.008, far: 20, fieldOfViewInDegrees: 30, fieldOfViewOrientation: .vertical)
        key.light.intensity = 2350
        key.light.color = UIColor(red: 1, green: 0.97, blue: 0.91, alpha: 1)
        fill.light.intensity = 950
        fill.light.color = UIColor(red: 0.77, green: 0.89, blue: 1, alpha: 1)
        rim.light.intensity = 1500
        rim.light.color = UIColor(red: 0.69, green: 0.84, blue: 1, alpha: 1)
        [camera, key, fill, rim].forEach { anchor.addChild($0) }
        renderer.scene.addAnchor(anchor)

        let drag = UIPanGestureRecognizer(target: self, action: #selector(rotate(_:)))
        drag.maximumNumberOfTouches = 1
        drag.allowedScrollTypesMask = .continuous
        let move = UIPanGestureRecognizer(target: self, action: #selector(pan(_:)))
        move.minimumNumberOfTouches = 2
        move.maximumNumberOfTouches = 2
        [drag, move, pinchGesture].forEach { $0.delegate = self }
        let tap = UITapGestureRecognizer(target: self, action: #selector(pick(_:)))
        tap.require(toFail: drag)
        tap.require(toFail: move)
        tap.require(toFail: pinchGesture)
        [drag, move, pinchGesture, tap].forEach { addGestureRecognizer($0) }
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { nil }

    func load(onReady: @escaping () -> Void, onFailure: @escaping () -> Void) {
        loadTask = Task { [weak self] in
            do {
                guard let url = Bundle.main.url(forResource: "Atlas", withExtension: "usdz") else {
                    throw AtlasAssetError.missingAsset
                }
                let entity = try await Entity(contentsOf: url)
                try Task.checkCancellation()
                guard let self else { return }
                try install(entity)
                onReady()
            } catch {
                guard !Task.isCancelled else { return }
                self?.logger.error("Atlas load failed: \(error.localizedDescription, privacy: .public)")
                onFailure()
            }
        }
    }

    func cancelLoad() {
        loadTask?.cancel()
    }

    private func install(_ entity: Entity) throws {
        guard !AtlasPart.all.isEmpty else { throw AtlasAssetError.emptyManifest }
        var models: [String: AtlasScenePart] = [:]
        var combined = BoundingBox.empty
        for part in AtlasPart.all {
            guard let layer = entity.findEntity(named: part.layer.rawValue),
                  let node = layer.findEntity(named: part.id),
                  node.components[ModelComponent.self] != nil else {
                throw AtlasAssetError.missingMesh(part.id)
            }
            let bounds = node.visualBounds(recursive: false, relativeTo: nil)
            guard !bounds.isEmpty else { throw AtlasAssetError.missingMesh(part.id) }
            models[part.id] = AtlasScenePart(entity: node, bounds: bounds)
            combined.formUnion(bounds)
        }
        parts = models
        atlasBounds = combined
        anchor.addChild(entity)
        if let state { apply(state.wrappedValue) }
    }

    func configure(_ binding: Binding<AtlasState>) {
        state = binding
        let value = binding.wrappedValue
        guard !parts.isEmpty, value != appliedState else { return }
        apply(value)
    }

    private func apply(_ value: AtlasState) {
        let selection = value.selectedID.flatMap { value.isVisible($0) ? $0 : nil }
        if selection != highlight?.id {
            highlight?.entity.removeFromParent()
            highlight = nil
            if let selection, let replacement = parts[selection]?.makeHighlight() {
                highlight = (selection, replacement)
            }
        }
        for (id, part) in parts {
            let enabled = value.isVisible(id) && id != highlight?.id
            if part.entity.isEnabled != enabled { part.entity.isEnabled = enabled }
        }
        appliedState = value
        updateCamera()
    }

    override func layoutSubviews() {
        super.layoutSubviews()
        renderer.frame = bounds
        updateCamera()
    }

    private func updateCamera() {
        guard let value = appliedState, bounds.width > 0, bounds.height > 0 else { return }
        let focus = value.focusID.flatMap { parts[$0]?.bounds } ?? atlasBounds
        let center = focus.center
        let horizontal = cos(value.pitch)
        let back = SIMD3<Float>(horizontal * sin(value.yaw), sin(value.pitch), horizontal * cos(value.yaw))
        let right = SIMD3<Float>(cos(value.yaw), 0, -sin(value.yaw))
        let up = simd_cross(back, right)
        let distance = max(1.0, focus.boundingRadius * 3.8)
        let aspect = Float(bounds.width / bounds.height)

        // Fit all eight corners in perspective. A narrow portrait stage can be width-limited.
        // Leave chest context around the heart during the cover/uncover comparison.
        var tangent: Float = value.focusID == "heart" ? 0.16 / distance : 0
        var planeExtent = SIMD2<Float>.zero
        let half = focus.extents * 0.5
        for x in [-half.x, half.x] {
            for y in [-half.y, half.y] {
                for z in [-half.z, half.z] {
                    let corner = SIMD3<Float>(x, y, z)
                    let depth = distance - simd_dot(back, corner)
                    let width = abs(simd_dot(right, corner))
                    let height = abs(simd_dot(up, corner))
                    planeExtent = simd_max(planeExtent, SIMD2(width, height))
                    tangent = max(tangent, 1.18 * max(width / aspect, height) / depth)
                }
            }
        }
        let fittedViewHeight = 2 * distance * tangent
        fittedPanExtent = planeExtent / fittedViewHeight
        let pan = boundedPan(value.pan, zoom: value.zoom)
        let target = center + (fittedViewHeight / value.zoom) * (up * pan.y - right * pan.x)
        camera.camera.fieldOfViewInDegrees = atan(tangent / value.zoom) * 360 / .pi
        camera.look(at: target, from: target + back * distance, relativeTo: anchor)
        key.look(at: .zero, from: camera.orientation.act([-3, 5, 5]), relativeTo: anchor)
        fill.look(at: .zero, from: camera.orientation.act([4, -1, 4]), relativeTo: anchor)
        rim.look(at: .zero, from: camera.orientation.act([1, 3, -5]), relativeTo: anchor)
    }

    private func boundedPan(_ pan: SIMD2<Float>, zoom: Float) -> SIMD2<Float> {
        // Each edge of a narrow or wide pose stays reachable without dragging the model out of view.
        let limit = fittedPanExtent * max(0, zoom - 1)
        return simd_clamp(pan, -limit, limit)
    }

    func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer,
                           shouldRecognizeSimultaneouslyWith otherGestureRecognizer: UIGestureRecognizer) -> Bool {
        !(gestureRecognizer is UITapGestureRecognizer || otherGestureRecognizer is UITapGestureRecognizer)
    }

    @objc private func rotate(_ drag: UIPanGestureRecognizer) {
        guard let state, drag.state == .began || drag.state == .changed || drag.state == .ended else { return }
        let delta = drag.translation(in: self)
        drag.setTranslation(.zero, in: self)
        var value = state.wrappedValue
        value.yaw -= Float(delta.x) * 0.010
        value.pitch += Float(delta.y) * 0.008
        state.wrappedValue = value
    }

    @objc private func zoom(_ pinch: UIPinchGestureRecognizer) {
        let phase = pinch.state
        guard let state, bounds.height > 0, phase == .began || phase == .changed || phase == .ended else {
            pinchCenter = nil
            return
        }
        let current: SIMD2<Float>
        if pinch.numberOfTouches >= 2 || phase == .began {
            let point = pinch.location(in: self)
            current = SIMD2(Float(point.x - bounds.midX), Float(point.y - bounds.midY)) / Float(bounds.height)
        } else {
            current = pinchCenter ?? .zero
        }
        let previous = pinchCenter ?? current
        var value = state.wrappedValue
        value.pan = boundedPan(value.pan, zoom: value.zoom)
        value.magnify(by: Float(pinch.scale), around: previous)
        value.pan = boundedPan(value.pan + current - previous, zoom: value.zoom)
        state.wrappedValue = value
        pinchCenter = phase == .ended ? nil : current
        pinch.scale = 1
    }

    @objc private func pan(_ move: UIPanGestureRecognizer) {
        guard let state, bounds.height > 0, move.state == .began || move.state == .changed else { return }
        let delta = move.translation(in: self)
        move.setTranslation(.zero, in: self)
        // The pinch already applies its centroid movement when both gestures recognize.
        guard pinchGesture.state != .began, pinchGesture.state != .changed else { return }
        let translation = SIMD2(Float(delta.x), Float(delta.y)) / Float(bounds.height)
        var value = state.wrappedValue
        let pan = boundedPan(value.pan, zoom: value.zoom)
        value.pan = boundedPan(pan + translation, zoom: value.zoom)
        state.wrappedValue = value
    }

    @objc private func pick(_ tap: UITapGestureRecognizer) {
        guard let state, !parts.isEmpty else { return }
        var value = state.wrappedValue
        if value != appliedState { apply(value) }
        guard let ray = renderer.ray(through: tap.location(in: renderer)) else { return }
        let candidates = parts.compactMap { id, part -> (id: String, entry: Float)? in
            guard value.isVisible(id),
                  let entry = part.bounds.entryDistance(origin: ray.origin, direction: ray.direction) else { return nil }
            return (id, entry)
        }.sorted { $0.entry < $1.entry }
        var nearest = Float.infinity
        var pickedID: String?
        for candidate in candidates where candidate.entry < nearest {
            if let hit = parts[candidate.id]?.hit(origin: ray.origin, direction: ray.direction, before: nearest) {
                nearest = hit
                pickedID = candidate.id
            }
        }
        value.select(pickedID)
        state.wrappedValue = value
    }
}

private enum AtlasAssetError: LocalizedError {
    case missingAsset
    case emptyManifest
    case missingMesh(String)

    var errorDescription: String? {
        switch self {
        case .missingAsset: "Atlas.usdz is missing from the app bundle."
        case .emptyManifest: "Atlas.json contains no usable parts."
        case .missingMesh(let id): "Missing mesh \(id) in Atlas.usdz."
        }
    }
}

@MainActor
private final class AtlasScenePart {
    let entity: Entity
    let bounds: BoundingBox
    private var pickingSurfaces: [AtlasPickingSurface]?

    init(entity: Entity, bounds: BoundingBox) {
        self.entity = entity
        self.bounds = bounds
    }

    func makeHighlight() -> ModelEntity? {
        guard let parent = entity.parent, let component = entity.components[ModelComponent.self] else { return nil }
        // Keep the imported model intact. Only the selected part uses a replacement entity.
        let materials = component.materials.map { original -> any RealityKit.Material in
            guard let source = original as? PhysicallyBasedMaterial else { return original }
            var material = PhysicallyBasedMaterial()
            material.faceCulling = source.faceCulling
            material.roughness = source.roughness
            material.baseColor.tint = UIColor(red: 1, green: 0.71, blue: 0.26, alpha: 1)
            material.emissiveColor = .init(color: UIColor(red: 1, green: 0.56, blue: 0.12, alpha: 1))
            material.emissiveIntensity = 0.27
            return material
        }
        let replacement = ModelEntity(mesh: component.mesh, materials: materials)
        replacement.transform = entity.transform
        parent.addChild(replacement)
        return replacement
    }

    func hit(origin: SIMD3<Float>, direction: SIMD3<Float>, before limit: Float) -> Float? {
        // Retain CPU buffers only for structures reached by a tap ray.
        if pickingSurfaces == nil, let model = entity.components[ModelComponent.self] {
            let content = model.mesh.contents
            let entityToWorld = entity.transformMatrix(relativeTo: nil)
            pickingSurfaces = content.instances.flatMap { instance -> [AtlasPickingSurface] in
                guard let mesh = content.models[instance.model] else { return [] }
                let worldToMesh = simd_inverse(entityToWorld * instance.transform)
                return mesh.parts.compactMap { part in
                    guard let indices = part.triangleIndices else { return nil }
                    return AtlasPickingSurface(positions: part.positions.elements,
                                               indices: indices.elements, worldToMesh: worldToMesh)
                }
            }
        }
        var nearest = limit
        for surface in pickingSurfaces ?? [] {
            nearest = surface.nearest(origin: origin, direction: direction, before: nearest)
        }
        return nearest < limit ? nearest : nil
    }
}

private struct AtlasPickingSurface {
    let positions: [SIMD3<Float>]
    let indices: [UInt32]
    let worldToMesh: simd_float4x4

    func nearest(origin: SIMD3<Float>, direction: SIMD3<Float>, before limit: Float) -> Float {
        let localOrigin = (worldToMesh * SIMD4<Float>(origin, 1)).xyz
        // Leave the transformed direction unnormalized so distances are comparable across surfaces.
        let localDirection = (worldToMesh * SIMD4<Float>(direction, 0)).xyz
        var nearest = limit
        for i in stride(from: 0, to: indices.count, by: 3) {
            let a = positions[Int(indices[i])]
            let ab = positions[Int(indices[i + 1])] - a
            let ac = positions[Int(indices[i + 2])] - a
            let p = simd_cross(localDirection, ac)
            let determinant = simd_dot(ab, p)
            guard abs(determinant) > 1e-10 else { continue }
            let offset = localOrigin - a
            let u = simd_dot(offset, p) / determinant
            guard u >= 0, u <= 1 else { continue }
            let q = simd_cross(offset, ab)
            let v = simd_dot(localDirection, q) / determinant
            guard v >= 0, u + v <= 1 else { continue }
            let distance = simd_dot(ac, q) / determinant
            if distance > 0, distance < nearest { nearest = distance }
        }
        return nearest
    }
}

private extension BoundingBox {
    func entryDistance(origin: SIMD3<Float>, direction: SIMD3<Float>) -> Float? {
        var entry: Float = 0
        var exit = Float.infinity
        for axis in 0..<3 {
            if abs(direction[axis]) < 1e-8 {
                guard origin[axis] >= min[axis], origin[axis] <= max[axis] else { return nil }
                continue
            }
            let a = (min[axis] - origin[axis]) / direction[axis]
            let b = (max[axis] - origin[axis]) / direction[axis]
            entry = Swift.max(entry, Swift.min(a, b))
            exit = Swift.min(exit, Swift.max(a, b))
            guard entry <= exit else { return nil }
        }
        return entry
    }
}

private extension SIMD4<Float> {
    var xyz: SIMD3<Float> { SIMD3(x, y, z) }
}
