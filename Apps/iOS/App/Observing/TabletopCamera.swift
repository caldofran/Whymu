import ARKit
import AstronomyKit
import Combine
import RealityKit
import SwiftUI
import UIKit
import simd

struct TabletopCommand {
    enum Action {
        case none, place, shrink, grow, reset
    }

    let id = UUID()
    var action: Action = .none
}

enum TabletopStatus: Equatable {
    case scanning, ready, needsAim, placed, failed
}

struct TabletopCamera: UIViewRepresentable {
    let date: Date
    let command: TabletopCommand
    let onStatus: (TabletopStatus) -> Void
    let onSelect: (String) -> Void

    func makeUIView(context: Context) -> TabletopViewport {
        TabletopViewport()
    }

    func updateUIView(_ view: TabletopViewport, context: Context) {
        view.configure(self, locale: context.environment.locale)
    }

    static func dismantleUIView(_ view: TabletopViewport, coordinator: ()) {
        view.close()
    }
}

@MainActor
final class TabletopViewport: UIView, ARSessionDelegate, UIGestureRecognizerDelegate {
    private let renderer = ARView(frame: .zero, cameraMode: .ar, automaticallyConfigureSession: false)
    private let crosshair = UIImageView(image: UIImage(systemName: "scope"))
    private let model = Entity()
    private let defaultScale: Float = 0.04
    private var worlds: [SolarWorld] = []
    private var renderedDate: Date?
    private var anchor: AnchorEntity?
    private var displayLink: CADisplayLink?
    private var activation: (any Cancellable)?
    private var inputs: TabletopCamera?
    private var lastCommand: UUID?
    private var status: TabletopStatus?
    private var locale = Locale.current
    private var sessionID: UUID?
    private var closed = false

    init() {
        super.init(frame: .zero)
        clipsToBounds = true
        addSubview(renderer)
        crosshair.contentMode = .scaleAspectFit
        crosshair.tintColor = .white
        crosshair.isAccessibilityElement = false
        crosshair.layer.shadowColor = UIColor.black.cgColor
        crosshair.layer.shadowOpacity = 0.9
        crosshair.layer.shadowRadius = 3
        crosshair.layer.shadowOffset = .zero
        addSubview(crosshair)

        let pinch = UIPinchGestureRecognizer(target: self, action: #selector(pinchModel(_:)))
        let rotation = UIRotationGestureRecognizer(target: self, action: #selector(rotateModel(_:)))
        pinch.delegate = self
        rotation.delegate = self
        [pinch, rotation, UITapGestureRecognizer(target: self, action: #selector(selectWorld(_:)))].forEach {
            renderer.addGestureRecognizer($0)
        }
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { nil }

    override func layoutSubviews() {
        super.layoutSubviews()
        renderer.frame = bounds
        crosshair.bounds = CGRect(x: 0, y: 0, width: 42, height: 42)
        crosshair.center = CGPoint(x: bounds.midX, y: bounds.midY)
    }

    override func didMoveToWindow() {
        super.didMoveToWindow()
        if window != nil && !closed {
            start()
        } else {
            stop()
        }
    }

    func configure(_ next: TabletopCamera, locale: Locale) {
        inputs = next
        if self.locale != locale {
            self.locale = locale
            updateAccessibility()
        }
        if anchor != nil && renderedDate != next.date { updateModel(at: next.date) }
        guard lastCommand != next.command.id else { return }
        lastCommand = next.command.id
        switch next.command.action {
        case .none: break
        case .place: place()
        case .shrink: resize(by: 1 / 1.2)
        case .grow: resize(by: 1.2)
        case .reset:
            removeModel()
            setStatus(placementTarget() == nil ? .scanning : .ready)
        }
    }

    func close() {
        closed = true
        inputs = nil
        stop()
    }

    private func start() {
        guard sessionID == nil else { return }
        sessionID = UUID()
        guard ARWorldTrackingConfiguration.isSupported else {
            setStatus(.failed)
            return
        }
        let configuration = ARWorldTrackingConfiguration()
        configuration.planeDetection = [.horizontal]
        configuration.environmentTexturing = .automatic
        renderer.session.delegate = self
        renderer.session.run(configuration, options: [.resetTracking, .removeExistingAnchors])
        activation = renderer.scene.subscribe(to: AccessibilityEvents.Activate.self) { @Sendable [weak self] event in
            let entity = event.entity
            Task { @MainActor in self?.select(entity) }
        }
        let link = CADisplayLink(target: self, selector: #selector(tick))
        link.preferredFrameRateRange = .init(minimum: 10, maximum: 30, preferred: 20)
        link.add(to: .main, forMode: .common)
        displayLink = link
        setStatus(.scanning)
    }

    private func stop() {
        guard sessionID != nil else { return }
        sessionID = nil
        displayLink?.invalidate()
        displayLink = nil
        activation?.cancel()
        activation = nil
        renderer.session.delegate = nil
        renderer.session.pause()
        removeModel()
        status = nil
    }

    private func setStatus(_ next: TabletopStatus) {
        guard status != next, let sessionID else { return }
        status = next
        if next == .failed { renderer.session.pause() }
        crosshair.tintColor = next == .ready ? SolarArt.color(0x7ef6ed) : .white
        Task { @MainActor [weak self] in
            guard let self, self.sessionID == sessionID, self.status == next else { return }
            self.inputs?.onStatus(next)
        }
    }

    @objc private func tick() {
        if status == .failed { return }
        if anchor != nil {
            let rotation = model.orientation.inverse * renderer.cameraTransform.rotation
            for world in worlds { world.faceGlow(towards: rotation) }
        } else if placementTarget() != nil {
            setStatus(.ready)
        } else if status != .needsAim {
            setStatus(.scanning)
        }
    }

    private func placementTarget() -> ARRaycastResult? {
        guard !renderer.bounds.isEmpty, let frame = renderer.session.currentFrame,
              case .normal = frame.camera.trackingState else { return nil }
        let center = CGPoint(x: renderer.bounds.midX, y: renderer.bounds.midY)
        return renderer.raycast(from: center, allowing: .existingPlaneGeometry, alignment: .horizontal).first
    }

    private func place() {
        guard sessionID != nil, anchor == nil, let date = inputs?.date else { return }
        guard let hit = placementTarget() else {
            setStatus(.needsAim)
            return
        }
        let position = hit.worldTransform.columns.3
        let placement = AnchorEntity(world: SIMD3(position.x, position.y, position.z))
        if worlds.isEmpty { buildModel() }
        if renderedDate != date { updateModel(at: date) }
        model.scale = .init(repeating: defaultScale)
        model.orientation = simd_quatf(angle: 0, axis: [0, 1, 0])
        placement.addChild(model)
        renderer.scene.addAnchor(placement)
        anchor = placement
        crosshair.isHidden = true
        becomeFirstResponder()
        setStatus(.placed)
    }

    private func removeModel() {
        if let anchor { renderer.scene.removeAnchor(anchor) }
        model.removeFromParent()
        anchor = nil
        crosshair.isHidden = false
    }

    private func buildModel() {
        let sphere = MeshResource.generateSphere(radius: 1)
        let quad = SolarArt.quad()
        worlds = WorldStyle.all.map { SolarWorld($0, sphere: sphere, quad: quad) }
        for world in worlds {
            world.entity.components.set(CollisionComponent(shapes: [.generateSphere(radius: 1.2)]))
            model.addChild(world.entity)
            if world.style.id != "Sun" { model.addChild(world.orbit) }
        }
        updateAccessibility()
    }

    private func updateAccessibility() {
        let cards = Catalog.shared.content(locale.language.languageCode?.identifier == "en").info
        for world in worlds {
            let name = cards[world.style.id]?.name ?? world.style.id
            world.entity.isAccessibilityElement = true
            world.entity.accessibilityLabelKey = .init(String.LocalizationValue(name), locale: locale)
            world.entity.accessibilityTraits = .button
            world.entity.accessibilitySystemActions = .activate
        }
    }

    private func updateModel(at date: Date) {
        let positions = Astronomy.positions(date)
        var centers: [String: SIMD3<Float>] = [:]
        for world in worlds {
            let style = world.style
            let distance = style.distance / max(0.0001, style.semimajorAxis)
            let host = style.parent.flatMap { centers[$0] } ?? .zero
            // Project the computed ecliptic positions onto the horizontal tabletop.
            let position = positions[style.id] ?? .zero
            let center = host + SIMD3(Float(position.x) * distance, 0, -Float(position.y) * distance)
            centers[style.id] = center
            world.entity.position = center + [0, style.radius + 0.08, 0]
            world.entity.scale = .init(repeating: style.radius)
            world.rotate(Float(Astronomy.spin(style.id, at: date)))
            if style.id != "Sun" {
                world.orbit.position = host + [0, 0.06, 0]
                let points = Astronomy.orbit(style.id, at: date).map {
                    SIMD3(Float($0.x) * distance, 0, -Float($0.y) * distance)
                }
                world.orbit.model = SolarGeometry.orbit(points: points, width: 0.028, color: .white, opacity: 0.72)
            }
        }
        renderedDate = date
    }

    private func resize(by ratio: Float) {
        guard anchor != nil else { return }
        model.scale = .init(repeating: min(0.075, max(0.022, model.scale.x * ratio)))
    }

    @objc private func pinchModel(_ gesture: UIPinchGestureRecognizer) {
        guard gesture.state == .changed else { return }
        resize(by: Float(gesture.scale))
        gesture.scale = 1
    }

    @objc private func rotateModel(_ gesture: UIRotationGestureRecognizer) {
        guard gesture.state == .changed else { return }
        rotate(by: -Float(gesture.rotation))
        gesture.rotation = 0
    }

    @objc private func selectWorld(_ gesture: UITapGestureRecognizer) {
        if let entity = renderer.entity(at: gesture.location(in: renderer)) { select(entity) }
    }

    private func select(_ entity: Entity) {
        guard anchor != nil, worlds.contains(where: { $0.entity === entity }) else { return }
        inputs?.onSelect(entity.name)
    }

    override var canBecomeFirstResponder: Bool { true }

    override var keyCommands: [UIKeyCommand]? {
        guard anchor != nil else { return [] }
        return [UIKeyCommand(input: "+", modifierFlags: [], action: #selector(growModel)),
                UIKeyCommand(input: "=", modifierFlags: [], action: #selector(growModel)),
                UIKeyCommand(input: "-", modifierFlags: [], action: #selector(shrinkModel)),
                UIKeyCommand(input: UIKeyCommand.inputLeftArrow, modifierFlags: [], action: #selector(turnLeft)),
                UIKeyCommand(input: UIKeyCommand.inputRightArrow, modifierFlags: [], action: #selector(turnRight))]
    }

    private func rotate(by radians: Float) {
        guard anchor != nil else { return }
        model.orientation *= simd_quatf(angle: radians, axis: [0, 1, 0])
    }

    @objc private func growModel() { resize(by: 1.2) }
    @objc private func shrinkModel() { resize(by: 1 / 1.2) }
    @objc private func turnLeft() { rotate(by: .pi / 12) }
    @objc private func turnRight() { rotate(by: -.pi / 12) }

    func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer,
                           shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer) -> Bool {
        (gestureRecognizer is UIPinchGestureRecognizer && other is UIRotationGestureRecognizer)
            || (gestureRecognizer is UIRotationGestureRecognizer && other is UIPinchGestureRecognizer)
    }

    nonisolated func session(_ session: ARSession, didFailWithError error: any Error) {
        Task { @MainActor [weak self] in self?.setStatus(.failed) }
    }

    nonisolated func sessionWasInterrupted(_ session: ARSession) {
        Task { @MainActor [weak self] in self?.setStatus(.failed) }
    }
}
