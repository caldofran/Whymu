import RealityKit
import SwiftUI
import UIKit
import simd
import os

struct ArmScene: UIViewRepresentable {
    let meshes: [ArmMesh]
    @Binding var state: ArmState
    let onFailure: () -> Void

    func makeUIView(context: Context) -> ArmViewport {
        let measurement = armSignposter.beginInterval("Build arm viewport")
        defer { armSignposter.endInterval("Build arm viewport", measurement) }
        let view = ArmViewport()
        do {
            try view.load(meshes)
        } catch {
            Task { @MainActor in onFailure() }
        }
        return view
    }

    func updateUIView(_ uiView: ArmViewport, context: Context) {
        uiView.configure($state)
    }
}

@MainActor
final class ArmViewport: UIView, UIGestureRecognizerDelegate {
    private let renderer = ARView(frame: .zero, cameraMode: .nonAR, automaticallyConfigureSession: false)
    private let anchor = AnchorEntity(world: .zero)
    private let camera = PerspectiveCamera()
    private let key = DirectionalLight()
    private let fill = DirectionalLight()
    private var state: Binding<ArmState>?
    private var pose: ElbowPose?
    private var flexion: Float = 0
    private var meshes: [ArmMesh] = []
    private var models: [ArmModel] = []
    private var selection: ArmPart?
    private var dragStart = CGPoint.zero
    private var forearmDrag: ForearmDrag?

    init() {
        super.init(frame: .zero)
        clipsToBounds = true
        renderer.environment.background = .color(UIColor(red: 0.90, green: 0.94, blue: 0.95, alpha: 1))
        renderer.renderOptions.formUnion([.disableCameraGrain, .disableMotionBlur, .disableDepthOfField])
        renderer.isUserInteractionEnabled = false
        renderer.isAccessibilityElement = false
        addSubview(renderer)

        camera.camera = .init(near: 0.01, far: 5, fieldOfViewInDegrees: 24, fieldOfViewOrientation: .vertical)
        key.light.intensity = 2150
        key.light.color = UIColor(red: 1, green: 0.96, blue: 0.90, alpha: 1)
        fill.light.intensity = 720
        fill.light.color = UIColor(red: 0.82, green: 0.90, blue: 1, alpha: 1)
        [camera, key, fill].forEach { anchor.addChild($0) }
        renderer.scene.addAnchor(anchor)

        let pan = UIPanGestureRecognizer(target: self, action: #selector(drag(_:)))
        pan.delegate = self
        pan.maximumNumberOfTouches = 1
        let pinch = UIPinchGestureRecognizer(target: self, action: #selector(zoom(_:)))
        let tap = UITapGestureRecognizer(target: self, action: #selector(selectPart(_:)))
        tap.require(toFail: pan)
        tap.require(toFail: pinch)
        [pan, pinch, tap].forEach { addGestureRecognizer($0) }
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { nil }

    func load(_ meshes: [ArmMesh]) throws {
        pose = ElbowPose(meshes: meshes)
        self.meshes = meshes
        models = try meshes.map { try ArmModel(mesh: $0, material: material($0.part)) }
        models.forEach { anchor.addChild($0.entity) }
    }

    private func material(_ part: ArmPart, highlighted: Bool = false) -> SimpleMaterial {
        let tint: UIColor = switch part {
        case .skin: UIColor(red: 0.93, green: 0.66, blue: 0.49, alpha: 1)
        case .humerus: UIColor(red: 1, green: 0.86, blue: 0.65, alpha: 1)
        case .radius: UIColor(red: 0.92, green: 0.73, blue: 0.51, alpha: 1)
        case .ulna: UIColor(red: 1, green: 0.93, blue: 0.79, alpha: 1)
        case .biceps: UIColor(red: 0.88, green: 0.29, blue: 0.19, alpha: 1)
        case .triceps: UIColor(red: 0.61, green: 0.18, blue: 0.26, alpha: 1)
        }
        let gold = UIColor(red: 1, green: 0.71, blue: 0.04, alpha: 1)
        var material = SimpleMaterial(color: highlighted ? gold : tint, roughness: 0.7, isMetallic: false)
        material.faceCulling = .none
        return material
    }

    func configure(_ binding: Binding<ArmState>) {
        state = binding
        let value = binding.wrappedValue
        let changesPose = value.flexion != flexion
        let measurement = changesPose && armSignposter.isEnabled
            ? armSignposter.beginInterval("Update arm pose")
            : nil
        defer {
            if let measurement { armSignposter.endInterval("Update arm pose", measurement) }
        }
        if let pose, changesPose {
            meshes = pose.posed(at: value.flexion)
            flexion = value.flexion
        }
        for (mesh, model) in zip(meshes, models) {
            model.entity.isEnabled = value.isVisible(mesh.part)
            if model.entity.isEnabled && mesh.part != .humerus && model.flexion != flexion {
                model.update(mesh, flexion: flexion)
            }
            if (mesh.part == selection) != (mesh.part == value.selected) {
                model.entity.model?.materials = [material(mesh.part, highlighted: mesh.part == value.selected)]
            }
        }
        selection = value.selected
        updateCamera()
    }

    override func layoutSubviews() {
        super.layoutSubviews()
        renderer.frame = bounds
        updateCamera()
    }

    private func updateCamera() {
        guard let value = state?.wrappedValue, bounds.width > 0, bounds.height > 0 else { return }
        // Keep the pivot stationary. Reserve the full 30 cm wrist arc on the shorter screen axis.
        let distance: Float = 1.8
        let extent: Float = 0.30 * max(1, Float(bounds.height / bounds.width))
        let tangent = 1.16 * extent / (distance * value.zoom)
        camera.camera.fieldOfViewInDegrees = atan(tangent) * 360 / .pi
        let horizontal = cos(value.pitch)
        let direction = SIMD3<Float>(horizontal * sin(value.yaw), sin(value.pitch), horizontal * cos(value.yaw))
        camera.look(at: .zero, from: direction * distance, relativeTo: anchor)
        key.look(at: .zero, from: camera.orientation.act([-4, 5, 5]), relativeTo: anchor)
        fill.look(at: .zero, from: camera.orientation.act([4, -2, 3]), relativeTo: anchor)
    }

    func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldReceive touch: UITouch) -> Bool {
        // A thin bone may already be outside the finger when the pan passes its recognition threshold.
        if gestureRecognizer is UIPanGestureRecognizer { dragStart = touch.location(in: renderer) }
        return true
    }

    @objc private func drag(_ pan: UIPanGestureRecognizer) {
        guard let state else { return }
        var value = state.wrappedValue
        if pan.state == .began {
            forearmDrag = nil
            if let ray = renderer.ray(through: dragStart),
               let hit = ArmPicking.intersection(origin: ray.origin, direction: ray.direction,
                                                  meshes: meshes, state: value) {
                forearmDrag = ForearmDrag(hit: hit, flexion: flexion, direction: ray.direction)
            }
        }
        guard pan.state == .began || pan.state == .changed || pan.state == .ended else { return }
        if let forearmDrag {
            let point = pan.location(in: renderer)
            guard let ray = renderer.ray(through: point) else { return }
            let rise = Float((dragStart.y - point.y) / min(bounds.width, bounds.height))
            guard let angle = forearmDrag.angle(origin: ray.origin, direction: ray.direction, rise: rise) else { return }
            value.setFlexion(angle)
        } else {
            let delta = pan.translation(in: self)
            pan.setTranslation(.zero, in: self)
            value.yaw -= Float(delta.x) * 0.011
            value.pitch += Float(delta.y) * 0.008
        }
        state.wrappedValue = value
    }

    @objc private func zoom(_ pinch: UIPinchGestureRecognizer) {
        guard let state, pinch.state == .changed || pinch.state == .ended else { return }
        state.wrappedValue.zoom *= Float(pinch.scale)
        pinch.scale = 1
    }

    @objc private func selectPart(_ tap: UITapGestureRecognizer) {
        guard let state, let ray = renderer.ray(through: tap.location(in: renderer)) else { return }
        // All meshes keep their original coordinates under an identity world anchor.
        if let part = ArmPicking.hit(origin: ray.origin, direction: ray.direction,
                                     meshes: meshes, state: state.wrappedValue) {
            state.wrappedValue.select(part)
        }
    }
}

// Vertex and triangle counts never change. Allocate each RealityKit resource once and update
// just the vertex buffers of the moving, visible structures.
@MainActor
private final class ArmModel {
    let entity: ModelEntity
    private let buffer: LowLevelMesh
    private(set) var flexion: Float = 0

    init(mesh: ArmMesh, material: SimpleMaterial) throws {
        let stride = MemoryLayout<SIMD3<Float>>.stride
        let descriptor = LowLevelMesh.Descriptor(
            vertexCapacity: mesh.positions.count,
            vertexAttributes: [
                .init(semantic: .position, format: .float3, offset: 0),
                .init(semantic: .normal, format: .float3, offset: stride)
            ],
            vertexLayouts: [.init(bufferIndex: 0, bufferStride: 2 * stride)],
            indexCapacity: mesh.indices.count, indexType: .uint32
        )
        let buffer = try LowLevelMesh(descriptor: descriptor)
        buffer.replaceUnsafeMutableIndices { bytes in
            mesh.indices.withUnsafeBytes { bytes.copyMemory(from: $0) }
        }
        let reach = SIMD3<Float>(repeating: 0.4)
        buffer.parts.append(.init(indexCount: mesh.indices.count, bounds: .init(min: -reach, max: reach)))
        self.buffer = buffer
        entity = ModelEntity(mesh: try MeshResource(from: buffer), materials: [material])
        entity.name = mesh.id
        update(mesh, flexion: 0)
    }

    func update(_ mesh: ArmMesh, flexion: Float) {
        self.flexion = flexion
        let normals = mesh.smoothNormals
        buffer.replaceUnsafeMutableBytes(bufferIndex: 0) { bytes in
            let vectors = bytes.bindMemory(to: SIMD3<Float>.self)
            for index in mesh.positions.indices {
                vectors[2 * index] = mesh.positions[index]
                vectors[2 * index + 1] = normals[index]
            }
        }
    }
}

private extension ArmMesh {
    var smoothNormals: [SIMD3<Float>] {
        var normals = Array(repeating: SIMD3<Float>.zero, count: positions.count)
        for i in stride(from: 0, to: indices.count, by: 3) {
            let a = Int(indices[i]), b = Int(indices[i + 1]), c = Int(indices[i + 2])
            let normal = simd_cross(positions[b] - positions[a], positions[c] - positions[a])
            normals[a] += normal
            normals[b] += normal
            normals[c] += normal
        }
        return normals.map { simd_length_squared($0) > 0 ? simd_normalize($0) : [0, 1, 0] }
    }
}

struct ForearmDrag {
    private let start: Float
    private let offset: SIMD3<Float>
    private let vertical: Bool

    init?(hit: ArmPicking.Hit, flexion: Float, direction: SIMD3<Float>) {
        let offset = hit.point - ElbowPose.pivot
        let alongForearm = simd_dot(offset, ElbowPose.rotation(flexion).act([0, -1, 0]))
        switch hit.part {
        case .radius, .ulna: break
        case .skin, .biceps:
            guard alongForearm > max(0.03, offset.y) else { return nil }
        default: return nil
        }
        self.offset = offset
        start = flexion
        let axis = ElbowPose.axis
        // Lock the gesture mode on touch-down so a changing ray cannot switch modes.
        vertical = abs(simd_dot(direction, axis)) <= 0.25 || simd_length(simd_cross(axis, offset)) <= 0.04
    }

    func angle(origin: SIMD3<Float>, direction: SIMD3<Float>, rise: Float) -> Float? {
        // The grabbed point traces a circle perpendicular to the hinge. Intersect the new
        // screen ray with that circle's plane. Near edge-on or at the hinge, drag vertically.
        if vertical { return start + rise * 200 }
        let axis = ElbowPose.axis
        let center = axis * simd_dot(offset, axis)
        let initial = offset - center
        let denominator = simd_dot(direction, axis)
        guard abs(denominator) > 0.05 else { return nil }
        let fromCenter = origin - ElbowPose.pivot - center
        let distance = -simd_dot(fromCenter, axis) / denominator
        guard distance > 0 else { return nil }
        let current = fromCenter + direction * distance
        guard simd_length(current) > 0.015 else { return nil }
        let delta = atan2(simd_dot(axis, simd_cross(initial, current)), simd_dot(initial, current))
        return start + delta * 180 / .pi
    }
}

enum ArmPicking {
    struct Hit {
        let part: ArmPart
        let point: SIMD3<Float>
    }

    static func hit(origin: SIMD3<Float>, direction: SIMD3<Float>, meshes: [ArmMesh], state: ArmState) -> ArmPart? {
        intersection(origin: origin, direction: direction, meshes: meshes, state: state)?.part
    }

    // Two-sided Möller–Trumbore intersections match the rendered triangles, including gaps between bones.
    static func intersection(origin: SIMD3<Float>, direction: SIMD3<Float>, meshes: [ArmMesh], state: ArmState) -> Hit? {
        var closest = Float.infinity
        var selected: ArmPart?
        for mesh in meshes where state.isVisible(mesh.part) {
            let vertices = mesh.positions, indices = mesh.indices
            for i in stride(from: 0, to: indices.count, by: 3) {
                let a = vertices[Int(indices[i])]
                let ab = vertices[Int(indices[i + 1])] - a
                let ac = vertices[Int(indices[i + 2])] - a
                let p = simd_cross(direction, ac)
                let determinant = simd_dot(ab, p)
                guard abs(determinant) > 1e-10 else { continue }
                let offset = origin - a
                let u = simd_dot(offset, p) / determinant
                guard u >= 0, u <= 1 else { continue }
                let q = simd_cross(offset, ab)
                let v = simd_dot(direction, q) / determinant
                guard v >= 0, u + v <= 1 else { continue }
                let distance = simd_dot(ac, q) / determinant
                if distance > 0, distance < closest {
                    closest = distance
                    selected = mesh.part
                }
            }
        }
        return selected.map { Hit(part: $0, point: origin + direction * closest) }
    }
}
