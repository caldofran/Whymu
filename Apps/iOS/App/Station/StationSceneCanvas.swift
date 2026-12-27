import RealityKit
import SpaceStationKit
import SwiftUI
import UIKit
import simd

struct StationSceneCanvas: UIViewRepresentable {
    let fix: StationFix?
    let date: Date
    let model: Bool
    let route: StationRoute?
    let paths: Bool
    let cameraInsets: EdgeInsets
    let onShowModel: (() -> Void)?

    func makeUIView(context: Context) -> StationViewport { StationViewport() }

    func updateUIView(_ uiView: StationViewport, context: Context) { uiView.configure(self) }
}

@MainActor
final class StationViewport: UIView, UIGestureRecognizerDelegate {
    private let renderer = ARView(frame: .zero, cameraMode: .nonAR, automaticallyConfigureSession: false)
    private let anchor = AnchorEntity(world: .zero)
    private let camera = PerspectiveCamera()
    private let globe = StationGlobe.make()
    private let halo: ModelEntity
    private let sky: ModelEntity
    private let station = StationModel.make()
    private let key = DirectionalLight()
    private let fill = DirectionalLight()
    private let trail = ModelEntity()
    private let stem: ModelEntity
    private let marker: ModelEntity

    private var state: StationSceneCanvas?
    private var displayLink: CADisplayLink?
    private var lastTick: CFTimeInterval?
    private var lastRoute: Date?
    private var lastEpoch: Date?
    private var dirty = true
    private var tracking = true
    private var yaw: Float = 0
    private var pitch: Float = 0
    private var zoom: Float = 1
    private var goalZoom: Float = 1
    private var stationHit: CGPoint?

    init() {
        let quad = SolarArt.quad()
        halo = StationGlobe.atmosphere(quad: quad)
        sky = SolarGeometry.backdrop(quad: quad)
        let material = SolarArt.unlit(SolarArt.color(0xffdf75))
        stem = ModelEntity(mesh: .generateCylinder(height: 1, radius: 0.006), materials: [material])
        marker = ModelEntity(mesh: .generateSphere(radius: 0.024), materials: [material])
        super.init(frame: .zero)
        clipsToBounds = true
        backgroundColor = SolarArt.color(0x050817)
        renderer.environment.background = .color(SolarArt.color(0x050817))
        renderer.renderOptions = [.disableCameraGrain, .disableMotionBlur, .disableDepthOfField]
        renderer.isUserInteractionEnabled = false
        addSubview(renderer)
        camera.camera = .init(near: 0.06, far: 240, fieldOfViewInDegrees: 30, fieldOfViewOrientation: .vertical)
        camera.addChild(sky)
        key.light.color = SolarArt.color(0xfff3e5)
        key.light.intensity = 2450
        fill.light.color = SolarArt.color(0xa6c9ff)
        fill.light.intensity = 950
        [camera, globe, halo, station, trail, marker, stem, key, fill].forEach { anchor.addChild($0) }
        renderer.scene.addAnchor(anchor)
        installInput()
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { nil }

    func configure(_ next: StationSceneCanvas) {
        if state?.model != next.model || (state?.fix == nil) != (next.fix == nil) { resetView() }
        if state?.cameraInsets != next.cameraInsets || state?.paths != next.paths || state?.route?.reference != next.route?.reference
            || state?.route?.epoch != next.route?.epoch || (!next.model && state?.date != next.date) { dirty = true }
        state = next
    }

    override func layoutSubviews() {
        super.layoutSubviews()
        renderer.frame = bounds
        dirty = true
    }

    override func didMoveToWindow() {
        super.didMoveToWindow()
        displayLink?.invalidate()
        displayLink = nil
        lastTick = nil
        guard window != nil else { return }
        let link = CADisplayLink(target: self, selector: #selector(frame(_:)))
        link.preferredFrameRateRange = .init(minimum: 30, maximum: 60, preferred: 60)
        link.add(to: .main, forMode: .common)
        displayLink = link
        dirty = true
        becomeFirstResponder()
    }

    private var showingModel: Bool { state?.model == true && state?.fix != nil }

    private func resetView() {
        tracking = true
        yaw = 0.08
        pitch = 0.09
        zoom = 1
        goalZoom = 1
        dirty = true
    }

    @objc private func frame(_ link: CADisplayLink) {
        defer { lastTick = link.timestamp }
        guard let state, bounds.width > 0, bounds.height > 0 else { return }
        let unsettled = abs(zoom - goalZoom) > 0.001
        guard dirty || unsettled else { return }
        let dt = min(0.05, link.timestamp - (lastTick ?? link.timestamp - 1 / 60))
        zoom += (goalZoom - zoom) * (unsettled ? Float(1 - exp(-dt * 14)) : 1)
        dirty = false
        let model = showingModel
        globe.isEnabled = !model
        halo.isEnabled = !model
        station.isEnabled = state.fix != nil
        marker.isEnabled = !model && state.fix != nil
        stem.isEnabled = marker.isEnabled
        trail.isEnabled = marker.isEnabled && state.paths

        if let fix = state.fix, !model {
            let ground = StationGlobe.geodetic(fix, radius: 1.014)
            let craft = StationGlobe.geodetic(fix, radius: StationGlobe.orbitRadius(fix))
            station.position = craft
            station.scale = .init(repeating: 0.205)
            marker.position = ground
            stem.position = (ground + craft) * 0.5
            let separation = craft - ground
            stem.orientation = simd_quatf(from: [0, 1, 0], to: simd_normalize(separation))
            stem.scale = [1, simd_length(separation), 1]
            if tracking {
                yaw = Float((fix.longitude + 90) * .pi / 180) - 0.98
                pitch = Float(fix.latitude * .pi / 180) * 0.63 - 0.11
            }
            updateTrail(state.route, date: state.date)
        } else {
            station.position = .zero
            station.scale = .one
        }

        let insets = state.cameraInsets
        let width = Float(max(1, bounds.width - insets.leading - insets.trailing))
        let height = Float(max(1, bounds.height - insets.top - insets.bottom))
        let pixelsPerUnit = max(2, min(width / (model ? 2.67 : 3.25), height / (model ? 2.12 : 2.76))) * zoom
        let distance: Float = model ? 7.4 : 11.5
        let blend: Float = !model && tracking && state.fix != nil ? min(0.82, max(0, (zoom - 0.88) * 0.68)) : 0
        let center = station.position * blend
        let radial = SIMD3<Float>(cos(pitch) * sin(yaw), sin(pitch), cos(pitch) * cos(yaw))
        camera.look(at: center, from: center + radial * distance, relativeTo: anchor)
        let rotation = camera.orientation
        let shift = SIMD3<Float>(Float(insets.trailing - insets.leading) / (2 * pixelsPerUnit),
                                 Float(insets.top - insets.bottom) / (2 * pixelsPerUnit), 0)
        camera.position += rotation.act(shift)
        let tangent = Float(bounds.height) / (2 * pixelsPerUnit * distance)
        camera.camera.fieldOfViewInDegrees = atan(tangent) * 360 / .pi
        let backHeight = tangent * abs(sky.position.z) * 2
        let skyHeight = max(backHeight, backHeight * Float(bounds.width / bounds.height) / 1.5)
        sky.scale = [skyHeight * 1.52, skyHeight * 1.015, 1]
        halo.orientation = rotation
        halo.position = rotation.act([0, 0, -0.22])
        if !model { station.orientation = rotation }
        else { station.orientation = .init(angle: 0, axis: [0, 1, 0]) }
        key.look(at: .zero, from: rotation.act([-4.4, 5.2, 4.7]), relativeTo: anchor)
        fill.look(at: .zero, from: rotation.act([4, -2.6, 3.2]), relativeTo: anchor)

        stationHit = nil
        if !model && state.fix != nil {
            let visible = rotation.inverse.act(station.position)
            if visible.z > 0 || hypot(visible.x, visible.y) > 1 {
                let point = rotation.inverse.act(station.position - camera.position)
                let scale = pixelsPerUnit * distance / max(0.05, -point.z)
                stationHit = CGPoint(x: bounds.midX + CGFloat(point.x * scale), y: bounds.midY - CGFloat(point.y * scale))
            }
        }
    }

    private func updateTrail(_ route: StationRoute?, date: Date) {
        guard trail.isEnabled, let route else {
            trail.isEnabled = false
            return
        }
        let sidereal: Double = 86_164.09
        if lastRoute != route.reference || lastEpoch != route.epoch {
            let points = route.samples.map { sample in
                let seconds = sample.date.timeIntervalSince(route.reference)
                let turn = simd_quatf(angle: Float(seconds * 2 * .pi / sidereal), axis: [0, 1, 0])
                let point = StationGlobe.geodetic(sample.fix, radius: StationGlobe.orbitRadius(sample.fix))
                return turn.act(point)
            }
            trail.model = SolarGeometry.orbit(points: points, width: 0.011, closed: false,
                                              color: SolarArt.color(0xffdb72), opacity: 0.87)
            lastRoute = route.reference
            lastEpoch = route.epoch
        }
        let seconds = date.timeIntervalSince(route.reference)
        trail.orientation = simd_quatf(angle: Float(-seconds * 2 * .pi / sidereal), axis: [0, 1, 0])
    }

    private func installInput() {
        let pan = UIPanGestureRecognizer(target: self, action: #selector(drag(_:)))
        pan.maximumNumberOfTouches = 1
        addGestureRecognizer(pan)
        let pinch = UIPinchGestureRecognizer(target: self, action: #selector(pinch(_:)))
        pinch.delegate = self
        addGestureRecognizer(pinch)
        let wheel = UIPanGestureRecognizer(target: self, action: #selector(wheel(_:)))
        wheel.allowedTouchTypes = []
        wheel.allowedScrollTypesMask = .all
        addGestureRecognizer(wheel)
        let tap = UITapGestureRecognizer(target: self, action: #selector(selectStation(_:)))
        let double = UITapGestureRecognizer(target: self, action: #selector(centerCamera))
        double.numberOfTapsRequired = 2
        tap.require(toFail: double)
        addGestureRecognizer(tap)
        addGestureRecognizer(double)
    }

    override var canBecomeFirstResponder: Bool { true }

    override var keyCommands: [UIKeyCommand]? {
        [UIKeyCommand(input: "0", modifierFlags: [], action: #selector(centerCamera)),
         UIKeyCommand(input: "+", modifierFlags: [], action: #selector(zoomIn)),
         UIKeyCommand(input: "=", modifierFlags: [], action: #selector(zoomIn)),
         UIKeyCommand(input: "-", modifierFlags: [], action: #selector(zoomOut)),
         UIKeyCommand(input: UIKeyCommand.inputLeftArrow, modifierFlags: [], action: #selector(orbitLeft)),
         UIKeyCommand(input: UIKeyCommand.inputRightArrow, modifierFlags: [], action: #selector(orbitRight)),
         UIKeyCommand(input: UIKeyCommand.inputUpArrow, modifierFlags: [], action: #selector(orbitUp)),
         UIKeyCommand(input: UIKeyCommand.inputDownArrow, modifierFlags: [], action: #selector(orbitDown))]
    }

    func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer,
                           shouldRecognizeSimultaneouslyWith otherGestureRecognizer: UIGestureRecognizer) -> Bool {
        gestureRecognizer is UIPinchGestureRecognizer || otherGestureRecognizer is UIPinchGestureRecognizer
    }

    private func orbit(dx: CGFloat, dy: CGFloat) {
        tracking = false
        yaw -= Float(dx) * 0.008
        pitch = min(1.55, max(-1.55, pitch + Float(dy) * 0.008))
        dirty = true
    }

    private func magnify(_ ratio: Float) {
        goalZoom = min(2.7, max(0.52, goalZoom * ratio))
        dirty = true
    }

    @objc private func drag(_ gesture: UIPanGestureRecognizer) {
        guard gesture.state == .changed else { return }
        let delta = gesture.translation(in: self)
        gesture.setTranslation(.zero, in: self)
        orbit(dx: delta.x, dy: delta.y)
    }

    @objc private func pinch(_ gesture: UIPinchGestureRecognizer) {
        guard gesture.state == .changed else { return }
        magnify(Float(gesture.scale))
        gesture.scale = 1
    }

    @objc private func wheel(_ gesture: UIPanGestureRecognizer) {
        guard gesture.state == .changed else { return }
        let delta = gesture.translation(in: self)
        gesture.setTranslation(.zero, in: self)
        magnify(exp(Float(min(0.52, max(-0.52, delta.y * 0.004)))))
    }

    @objc private func selectStation(_ gesture: UITapGestureRecognizer) {
        becomeFirstResponder()
        guard !showingModel, let stationHit else { return }
        let point = gesture.location(in: self)
        if hypot(point.x - stationHit.x, point.y - stationHit.y) < 31 { state?.onShowModel?() }
    }

    @objc private func centerCamera() { resetView() }
    @objc private func zoomIn() { magnify(1.24) }
    @objc private func zoomOut() { magnify(1 / 1.24) }
    @objc private func orbitLeft() { orbit(dx: -20, dy: 0) }
    @objc private func orbitRight() { orbit(dx: 20, dy: 0) }
    @objc private func orbitUp() { orbit(dx: 0, dy: -20) }
    @objc private func orbitDown() { orbit(dx: 0, dy: 20) }
}

@MainActor
private enum StationGlobe {
    static func geodetic(_ fix: StationFix, radius: Float) -> SIMD3<Float> {
        location(latitude: Float(fix.latitude) * .pi / 180, longitude: Float(fix.longitude) * .pi / 180) * radius
    }

    // Display altitude and station size are enlarged to tell them apart from the surface.
    static func orbitRadius(_ fix: StationFix) -> Float { 1 + Float(fix.altitude) / 1000 }

    static func make() -> ModelEntity {
        let mesh = sphere()
        let body = ModelEntity(mesh: mesh, materials: [material(texture: nil)])
        if let url = SolarArt.asset("earth_daymap", extension: "jpg", subdirectory: "maps") {
            Task { @MainActor [weak body] in
                guard let texture = try? await TextureResource(contentsOf: url) else { return }
                body?.model?.materials = [material(texture: texture)]
            }
        }
        return body
    }

    static func atmosphere(quad: MeshResource) -> ModelEntity {
        let size = 160
        let tile = SolarArt.texture(width: size, height: size, name: "iss-earth-atmosphere") { x, y in
            let u = (Float(x) + 0.5) * 2 / Float(size) - 1
            let v = (Float(y) + 0.5) * 2 / Float(size) - 1
            let radius = hypot(u, v) * 1.11
            let altitude = max(0, radius - 1)
            let halation = exp(-altitude * 29) * (1 - SolarArt.smooth(0.032, 0.11, altitude))
            let intensity = 0.48 + 0.50 * SolarArt.smooth(-1, 0.8, -u + 0.52 * v)
            return (0.28, 0.63, 1, radius > 0.94 ? halation * intensity * 0.88 : 0)
        }
        var glow = SolarArt.unlit(.white, transparent: true)
        glow.color = .init(tint: .white, texture: tile.map { .init($0) })
        let entity = ModelEntity(mesh: quad, materials: [glow])
        entity.scale = .init(repeating: 2.22)
        entity.isEnabled = tile != nil
        return entity
    }

    private static func material(texture: TextureResource?) -> PhysicallyBasedMaterial {
        var material = PhysicallyBasedMaterial()
        material.baseColor = .init(tint: texture == nil ? SolarArt.color(0x406dca) : .white,
                                   texture: texture.map { .init($0) })
        material.emissiveColor = .init(color: SolarArt.color(0xb9c6ed), texture: texture.map { .init($0) })
        material.emissiveIntensity = 0.11
        material.roughness = .init(floatLiteral: 0.79)
        return material
    }

    private static func sphere() -> MeshResource {
        let columns = 96
        let rows = 52
        var positions: [SIMD3<Float>] = []
        var uv: [SIMD2<Float>] = []
        var triangles: [UInt32] = []
        for row in 0...rows {
            let v = Float(row) / Float(rows)
            for column in 0...columns {
                let u = Float(column) / Float(columns)
                positions.append(location(latitude: (.pi / 2) - v * .pi, longitude: u * 2 * .pi - .pi))
                uv.append([u, 1 - v])
                guard row < rows, column < columns else { continue }
                let nextRow = UInt32(columns + 1)
                let i = UInt32(positions.count - 1)
                triangles.append(contentsOf: [i, i + nextRow, i + 1, i + 1, i + nextRow, i + nextRow + 1])
            }
        }
        var mesh = MeshDescriptor(name: "Geographic Earth")
        mesh.positions = .init(positions)
        mesh.normals = .init(positions)
        mesh.textureCoordinates = .init(uv)
        mesh.primitives = .triangles(triangles)
        return (try? MeshResource.generate(from: [mesh])) ?? .generateSphere(radius: 1)
    }

    private static func location(latitude: Float, longitude: Float) -> SIMD3<Float> {
        [cos(latitude) * cos(longitude), sin(latitude), -cos(latitude) * sin(longitude)]
    }
}
