import AstronomyKit
import RealityKit
import SwiftUI
import UIKit
import simd

struct SolarScene: UIViewRepresentable {
    let date: Date
    let focus: String?
    let eventKind: String?
    let english: Bool
    let labels: Bool
    let paths: Bool
    let proportional: Bool
    let zoom: Double
    let resetID: Int
    var overhead = false
    var showBelt = true
    var reduceMotion = false
    var cameraInsets = EdgeInsets()
    var eventDate: Date? = nil
    var onExitFocus: (() -> Void)? = nil
    var onBack: (() -> Void)? = nil
    let onSelect: (String) -> Void

    func makeUIView(context: Context) -> SolarViewport {
        SolarViewport()
    }

    func updateUIView(_ uiView: SolarViewport, context: Context) {
        uiView.configure(self)
    }
}

@MainActor
final class SolarViewport: UIView {
    private let renderer = ARView(frame: .zero, cameraMode: .nonAR, automaticallyConfigureSession: false)
    private let anchor = AnchorEntity(world: .zero)
    private let camera = PerspectiveCamera()
    private let key = DirectionalLight()
    private let fill = DirectionalLight()
    private let sunlight = PointLight()
    private let backdrop: ModelEntity
    private let belt: ModelEntity
    private let guide: ModelEntity
    private let worlds: [SolarWorld]
    private let worldByID: [String: SolarWorld]

    var inputs: SolarScene?
    private var displayLink: CADisplayLink?
    private var lastTick: CFTimeInterval?
    private var needsFrame = true
    private var ephemerisDate: Date?
    private var ephemeris: [String: SIMD3<Double>] = [:]
    private var labelButtons: [String: SolarNameButton] = [:]
    private var projections: [SolarProjection] = []
    private var fittingRect = CGRect.zero
    private var projectedBelt: CGPoint?
    private var beltFocus: Bool { inputs?.focus == "Belt" }
    var focusedWorld: String? { inputs?.focus.flatMap { worldByID[$0] == nil ? nil : $0 } }

    private var event: Alignment? { inputs?.eventKind.flatMap(Alignment.init(rawValue:)) }
    private var alignmentYaw: Float = 0
    private var yaw: Float = 0
    private var goalYaw: Float = 0
    private var pitch: Float = 0
    private var goalPitch: Float = 0
    private var zoom: Float = 1
    private var goalZoom: Float = 1
    private var pan = SIMD2<Float>.zero
    private var goalPan = SIMD2<Float>.zero
    private var lastOrbitBuild: CFTimeInterval = 0
    private var exitingFocus = false

    init() {
        let sphere = MeshResource.generateSphere(radius: 1)
        let quad = SolarArt.quad()
        let worlds = WorldStyle.all.map { SolarWorld($0, sphere: sphere, quad: quad) }
        self.worlds = worlds
        worldByID = Dictionary(uniqueKeysWithValues: worlds.map { ($0.style.id, $0) })
        backdrop = SolarGeometry.backdrop(quad: quad)
        belt = SolarGeometry.asteroids()
        guide = SolarGeometry.alignmentGuide()
        super.init(frame: .zero)
        clipsToBounds = true
        backgroundColor = SolarArt.color(0x050817)
        renderer.environment.background = .color(SolarArt.color(0x050817))
        renderer.renderOptions.formUnion([.disableCameraGrain, .disableMotionBlur, .disableDepthOfField])
        renderer.isUserInteractionEnabled = false
        renderer.isAccessibilityElement = false
        addSubview(renderer)

        camera.camera = .init(near: 0.06, far: 240, fieldOfViewInDegrees: 30, fieldOfViewOrientation: .vertical)
        camera.addChild(backdrop)
        anchor.addChild(camera)
        anchor.addChild(belt)
        anchor.addChild(guide)
        for world in worlds {
            anchor.addChild(world.entity)
            anchor.addChild(world.orbit)
        }
        key.light.color = SolarArt.color(0xfff1de)
        key.light.intensity = 2150
        fill.light.color = SolarArt.color(0xc4d8ff)
        fill.light.intensity = 480
        sunlight.light.color = SolarArt.color(0xffd0a1)
        sunlight.light.intensity = 450
        sunlight.light.attenuationRadius = 24
        sunlight.light.attenuationFalloffExponent = 1
        [key, fill, sunlight].forEach { anchor.addChild($0) }
        renderer.scene.addAnchor(anchor)
        installInput()
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { nil }

    override func layoutSubviews() {
        super.layoutSubviews()
        renderer.frame = bounds
        needsFrame = true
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
        needsFrame = true
        becomeFirstResponder()
    }

    override func pressesBegan(_ presses: Set<UIPress>, with event: UIPressesEvent?) {
        if presses.contains(where: {
            $0.key?.keyCode == .keyboardEscape || $0.key?.charactersIgnoringModifiers == UIKeyCommand.inputEscape
        }) {
            goBack()
        } else {
            super.pressesBegan(presses, with: event)
        }
    }

    func goBack() {
        if let back = inputs?.onBack { back() } else { inputs?.onExitFocus?() }
    }

    func configure(_ next: SolarScene) {
        let previous = inputs
        inputs = next
        let modeChanged = previous?.focus != next.focus || previous?.eventKind != next.eventKind
            || previous?.eventDate != next.eventDate
        let resetChanged = previous?.resetID != next.resetID || previous?.overhead != next.overhead
        if previous == nil || modeChanged || resetChanged {
            if event != nil { setAlignmentYaw(at: next.eventDate ?? next.date) }
            resetCamera(entering: previous == nil || modeChanged, externalZoom: previous == nil ? next.zoom : 1)
        } else if let previous, previous.zoom != next.zoom, previous.zoom > 0 {
            magnify(Float(next.zoom / previous.zoom))
        }
        if previous?.english != next.english || labelButtons.isEmpty { localize(english: next.english) }
        if previous?.labels != next.labels || previous?.paths != next.paths || previous?.proportional != next.proportional
            || previous?.showBelt != next.showBelt || previous?.cameraInsets != next.cameraInsets {
            needsFrame = true
        }
    }

    func resetCamera(entering: Bool = false, externalZoom: Double = 1) {
        guard let inputs else { return }
        let world = focusedWorld
        goalYaw = event == nil ? (world == "Jupiter" ? 0.65 : world == nil ? -0.65 : -0.1) : alignmentYaw
        goalPitch = event != nil ? 0.55 : world == "Jupiter" ? 0.78 : world == "Earth" ? 0.58 : world == nil ? 0.48 : 0.26
        if inputs.overhead && world == nil && event == nil { goalPitch = 1.55 }
        goalYaw = yaw + atan2(sin(goalYaw - yaw), cos(goalYaw - yaw))
        goalPan = .zero
        goalZoom = Float(min(max(externalZoom, 0.24), 6))
        exitingFocus = false
        if entering {
            yaw = goalYaw
            pitch = goalPitch
            pan = .zero
            zoom = world == nil ? goalZoom : goalZoom * 0.76
        }
        needsFrame = true
    }

    func rotate(dx: CGFloat, dy: CGFloat) {
        goalYaw -= Float(dx) * 0.007
        goalPitch = min(1.553, max(-1.553, goalPitch + Float(dy) * 0.007))
        needsFrame = true
    }

    func translate(dx: CGFloat, dy: CGFloat) {
        guard focusedWorld == nil else { return }
        goalPan += [Float(dx), Float(dy)]
        needsFrame = true
    }

    func magnify(_ ratio: Float, around location: CGPoint? = nil) {
        guard ratio.isFinite, ratio > 0, let inputs else { return }
        let hasFocus = focusedWorld != nil
        let minimum: Float = hasFocus ? 0.24 : 0.32
        let maximum: Float = hasFocus ? 2 : inputs.proportional && event == nil ? 44 : 9
        let requested = goalZoom * ratio
        if hasFocus, requested < minimum, ratio < 1, !exitingFocus, let onExitFocus = inputs.onExitFocus {
            exitingFocus = true
            onExitFocus()
            return
        }
        let next = min(maximum, max(minimum, requested))
        if !hasFocus, let location {
            let point = SIMD2<Float>(Float(location.x - fittingRect.midX), Float(location.y - fittingRect.midY))
            goalPan = point + (goalPan - point) * (next / goalZoom)
        }
        goalZoom = next
        needsFrame = true
    }

    func pick(at point: CGPoint) {
        let hit = projections.filter { body in
            body.id != focusedWorld && hypot(point.x - body.center.x, point.y - body.center.y)
                < max(22, body.radius * (body.id == "Saturn" ? 1.65 : 1.06))
        }.min {
            let left = hypot(point.x - $0.center.x, point.y - $0.center.y)
            let right = hypot(point.x - $1.center.x, point.y - $1.center.y)
            let leftHitsSurface = left < $0.radius
            let rightHitsSurface = right < $1.radius
            if leftHitsSurface && rightHitsSurface { return $0.depth < $1.depth }
            if leftHitsSurface != rightHitsSurface { return leftHitsSurface }
            return left < right
        }
        if let hit {
            inputs?.onSelect(hit.id)
        } else if let projectedBelt, hypot(point.x - projectedBelt.x, point.y - projectedBelt.y) < 24 {
            inputs?.onSelect("Belt")
        }
    }

    private func localize(english: Bool) {
        let catalog = Catalog.shared.content(english).info
        for id in worlds.map(\.style.id) + ["Belt"] {
            let button: SolarNameButton
            if let existing = labelButtons[id] {
                button = existing
            } else {
                button = SolarNameButton()
                button.isHidden = true
                button.accessibilityIdentifier = "scene-\(id)"
                button.addAction(UIAction { [weak self] _ in self?.inputs?.onSelect(id) }, for: .touchUpInside)
                addSubview(button)
                labelButtons[id] = button
            }
            let card = catalog[id]
            let color = card.flatMap { UInt32($0.color.dropFirst(), radix: 16) } ?? 0xc3cae8
            button.setName(card?.name ?? id, tint: SolarArt.color(color))
        }
        needsFrame = true
    }

    @objc private func frame(_ link: CADisplayLink) {
        defer { lastTick = link.timestamp }
        guard let inputs, bounds.width > 0, bounds.height > 0 else { return }
        let date = inputs.date
        let newDate = ephemerisDate.map { abs(date.timeIntervalSince($0)) >= 0.5 } ?? true
        if newDate {
            ephemeris = Astronomy.positions(date)
            ephemerisDate = date
        }
        let settling = abs(yaw - goalYaw) > 0.0005 || abs(pitch - goalPitch) > 0.0005
            || abs(zoom - goalZoom) > 0.0005 || simd_distance(pan, goalPan) > 0.1
        guard settling || needsFrame || newDate else { return }
        needsFrame = false
        let dt = min(0.05, link.timestamp - (lastTick ?? link.timestamp - 1 / 60))
        let ease = settling && !inputs.reduceMotion ? Float(1 - exp(-dt * 15)) : 1
        yaw += (goalYaw - yaw) * ease
        pitch += (goalPitch - pitch) * ease
        zoom += (goalZoom - zoom) * ease
        pan += (goalPan - pan) * ease

        let activeEvent = event
        let worldFocus = focusedWorld
        let real = inputs.proportional && worldFocus == nil && activeEvent == nil
        if let ephemerisDate {
            updateWorlds(date: ephemerisDate, time: link.timestamp, focus: worldFocus,
                         event: activeEvent, proportional: real, showPaths: inputs.paths)
        }
        let beltVisible = (inputs.showBelt || beltFocus) && worldFocus == nil && activeEvent == nil
        belt.isEnabled = beltVisible
        let beltScale: Float = real ? 0.15 : 1
        if beltVisible {
            belt.scale = .init(repeating: beltScale)
            let days = date.timeIntervalSinceReferenceDate / 86400
            belt.orientation = simd_quatf(angle: Float((days * 0.0036).truncatingRemainder(dividingBy: 2 * .pi)), axis: [0, 1, 0])
        }

        fittingRect = framingRect(inputs.cameraInsets)
        let pose = frameCamera(in: fittingRect, focus: worldFocus, event: activeEvent, overhead: inputs.overhead)
        updateLighting(pose: pose, focus: worldFocus, event: activeEvent)
        updateLabels(pose: pose, inputs: inputs, event: activeEvent, focus: worldFocus, beltVisible: beltVisible,
                     beltScale: beltScale)
    }

    private func updateWorlds(date: Date, time: CFTimeInterval, focus: String?, event: Alignment?,
                              proportional: Bool, showPaths: Bool) {
        let canRebuild = time - lastOrbitBuild > 0.36
        var rebuilt = false
        for world in worlds {
            let style = world.style
            let id = style.id
            let host = style.parent
            let visible: Bool
            if let event {
                visible = event.bodies.contains(id)
            } else if let focus {
                visible = id == focus || host == focus
            } else {
                visible = host == nil || (!proportional && (id == "Moon" || zoom > 2))
            }
            world.entity.isEnabled = visible
            world.orbit.isEnabled = visible && showPaths && id != "Sun"
                && (focus == nil || (host != nil && id != focus)) && (event == nil || id == "Moon")
            guard visible else { continue }
            let factor = event?.distanceScale ?? (proportional ? 0.25 : style.distance / max(0.0001, style.semimajorAxis))
            let offset = host.flatMap { worldByID[$0]?.entity.position } ?? .zero
            world.entity.position = worldCoordinates(ephemeris[id] ?? .zero) * factor + (focus == id ? .zero : offset)
            let radius = proportional ? min(style.radius * 0.42, id == "Sun" ? 0.04 : style.semimajorAxis * 0.06) : style.radius
            world.entity.scale = .init(repeating: radius)
            if world.lastSpin != date {
                world.rotate(Float(Astronomy.spin(id, at: date)))
                world.lastSpin = date
            }
            guard world.orbit.isEnabled else { continue }
            world.orbit.position = offset
            let stale = world.orbitDate.map { abs(date.timeIntervalSince($0)) > 86400 * 14 } ?? true
            let width: Float = focus != nil ? 0.0026 : event != nil ? 0.0040 : 0.0105
            if world.orbitScale != factor || world.orbitWidth != width || (stale && canRebuild) {
                let points = Astronomy.orbit(id, at: date).map { worldCoordinates($0) * factor }
                world.orbit.model = SolarGeometry.orbit(points: points, width: width)
                world.orbitDate = date
                world.orbitScale = factor
                world.orbitWidth = width
                rebuilt = true
            }
        }
        if rebuilt { lastOrbitBuild = time }
    }

    private func worldCoordinates(_ vector: SIMD3<Double>) -> SIMD3<Float> {
        [Float(vector.x), Float(vector.z), -Float(vector.y)]
    }

    private func setAlignmentYaw(at date: Date) {
        let position = Astronomy.positions(date)
        let earth = position["Earth"] ?? .zero
        let direction = event == .conjunction ? (position["Saturn"] ?? .zero) - earth : earth
        alignmentYaw = Float(atan2(direction.y, direction.x))
    }

    private func framingRect(_ insets: EdgeInsets) -> CGRect {
        let rtl = effectiveUserInterfaceLayoutDirection == .rightToLeft
        return CGRect(x: rtl ? insets.trailing : insets.leading, y: insets.top,
                      width: max(1, bounds.width - insets.leading - insets.trailing),
                      height: max(1, bounds.height - insets.top - insets.bottom))
    }

    private func frameCamera(in rect: CGRect, focus: String?, event: Alignment?, overhead: Bool) -> SolarCameraPose {
        let width = Float(rect.width)
        let height = Float(rect.height)
        let portrait = width < height * 0.91
        var pixelsPerUnit = portrait && !overhead ? min(width / 10.8, height / 17.7)
            : min(width / 17, height / (overhead ? 22 : 11.6))
        var center = SIMD3<Float>.zero
        var distance: Float = 31
        var roll: Float = overhead ? 0 : portrait ? -0.98 : -0.18

        if beltFocus {
            pixelsPerUnit = min(width / 10.9, height / 9.5)
            roll = -0.18
        } else if let focus, let body = worldByID[focus] {
            center = body.entity.position
            let fraction: Float = focus == "Saturn" ? 0.167 : focus == "Jupiter" ? 0.183 : 0.233
            pixelsPerUnit = min(width, height) * fraction / body.style.radius
            distance = max(3.2, body.style.radius * 18)
            roll = 0
        }

        guide.isEnabled = false
        if let event {
            let points = event.bodies.compactMap { worldByID[$0]?.entity.position }
            if let start = points.first, let end = points.last {
                let lower = points.reduce(start) { simd_min($0, $1) }
                let upper = points.reduce(start) { simd_max($0, $1) }
                center = (upper + lower) / 2
                let span = max(3, simd_distance(lower, upper))
                pixelsPerUnit = min(width / (span + 3.2), height / 4.15)
                distance = max(15, span * 3)
                roll = -0.13
                let guideLength = simd_distance(start, end)
                if guideLength > 0.001 {
                    guide.look(at: end, from: start, relativeTo: anchor)
                    guide.scale = [0.012, 0.012, guideLength]
                    guide.isEnabled = true
                }
            }
        }

        pixelsPerUnit *= zoom
        let forward = SIMD3<Float>(cos(pitch) * sin(yaw), sin(pitch), cos(pitch) * cos(yaw))
        camera.look(at: center, from: center + forward * distance, relativeTo: anchor)
        camera.orientation *= simd_quatf(angle: roll, axis: [0, 0, 1])
        let screenShift = SIMD2<Float>(Float(rect.midX - bounds.midX), Float(rect.midY - bounds.midY)) + pan
        let worldShift = camera.orientation.act([-screenShift.x / pixelsPerUnit, screenShift.y / pixelsPerUnit, 0])
        camera.position += worldShift

        let halfHeight = Float(bounds.height) / (2 * pixelsPerUnit)
        let halfTangent = halfHeight / distance
        let fieldOfView = atan(halfTangent) * 360 / .pi
        if abs(camera.camera.fieldOfViewInDegrees - fieldOfView) > 0.0001 {
            camera.camera.fieldOfViewInDegrees = fieldOfView
        }
        let backHeight = 2 * halfTangent * abs(backdrop.position.z)
        let aspect = Float(bounds.width / bounds.height)
        let backdropHeight = max(backHeight, backHeight * aspect / 1.5)
        backdrop.scale = [backdropHeight * 1.5 * 1.015, backdropHeight * 1.015, 1]
        return SolarCameraPose(position: camera.position, orientation: camera.orientation,
                               viewport: bounds.size, focalLength: CGFloat(pixelsPerUnit * distance))
    }

    private func updateLighting(pose: SolarCameraPose, focus: String?, event: Alignment?) {
        let rotation = pose.orientation
        key.look(at: .zero, from: rotation.act([-4.4, 5.2, 4.7]), relativeTo: anchor)
        fill.look(at: .zero, from: rotation.act([4, -2.6, 3.2]), relativeTo: anchor)
        // A camera fill keeps surfaces readable at every date. The light at the Sun adds a warm, spatial highlight.
        let target = focus.flatMap { worldByID[$0]?.entity.position }
        if let target, simd_length_squared(target) > 0.01 {
            sunlight.light.intensity = 360 * max(0.4, simd_length(target))
        } else {
            sunlight.light.intensity = event == nil ? 450 : 275
        }
        for world in worlds where world.entity.isEnabled { world.faceGlow(towards: rotation) }
    }

    private func updateLabels(pose: SolarCameraPose, inputs: SolarScene, event: Alignment?, focus: String?,
                              beltVisible: Bool, beltScale: Float) {
        projections = worlds.compactMap { world in
            guard world.entity.isEnabled, let projected = pose.project(world.entity.position) else { return nil }
            return SolarProjection(id: world.style.id, center: projected.center,
                                   radius: CGFloat(world.entity.scale.x) * pose.focalLength / projected.depth,
                                   depth: projected.depth, isMoon: world.style.parent != nil)
        }
        let readableRect = fittingRect.insetBy(dx: 8, dy: 8)
        var reserved = projections.map { $0.frame }
        var placed: Set<String> = []
        if inputs.labels {
            for body in projections where body.id != focus && (!body.isMoon || focus != nil || event != nil || zoom >= 1.6) {
                let covered = projections.contains {
                    $0.depth < body.depth && hypot($0.center.x - body.center.x, $0.center.y - body.center.y)
                        + body.radius * 0.55 < $0.radius
                }
                guard !covered, let button = labelButtons[body.id] else { continue }
                if place(button, around: body.center, radius: body.radius, in: readableRect, occupied: &reserved) {
                    placed.insert(body.id)
                }
            }
        }

        projectedBelt = nil
        if beltVisible, !beltFocus, inputs.labels, zoom >= 0.9, let button = labelButtons["Belt"] {
            for index in 0..<14 {
                let angle = Float(index) * 2 * .pi / 14
                let anchor: SIMD3<Float> = [4.54 * cos(angle) * beltScale, 0, 4.54 * sin(angle) * beltScale]
                guard let point = pose.project(anchor)?.center,
                      readableRect.insetBy(dx: 10, dy: 8).contains(point) else { continue }
                if place(button, around: point, radius: 5, in: readableRect, occupied: &reserved) {
                    projectedBelt = point
                    placed.insert("Belt")
                    break
                }
            }
        }
        for (id, button) in labelButtons { button.isHidden = !placed.contains(id) }
    }

    private func place(_ button: SolarNameButton, around center: CGPoint, radius: CGFloat, in area: CGRect,
                       occupied: inout [CGRect]) -> Bool {
        let size = button.measuredSize
        let reach = max(6, radius) + 13
        let offsets: [CGPoint] = [
            CGPoint(x: 0, y: reach), CGPoint(x: 0, y: -reach),
            CGPoint(x: reach + size.width / 2 - 7, y: 0), CGPoint(x: -reach - size.width / 2 + 7, y: 0),
            CGPoint(x: 0, y: reach + 23), CGPoint(x: 0, y: -reach - 23),
        ]
        for offset in offsets {
            let tag = CGRect(x: center.x + offset.x - size.width / 2,
                             y: center.y + offset.y - size.height / 2, width: size.width, height: size.height)
            guard area.contains(tag), !occupied.contains(where: { $0.intersects(tag.insetBy(dx: -3, dy: -2)) }) else { continue }
            button.frame = tag.insetBy(dx: 0, dy: (size.height - 44) / 2)
            occupied.append(tag)
            return true
        }
        return false
    }
}

private enum Alignment: String {
    case conjunction, transit, solar, lunar

    var bodies: [String] {
        switch self {
        case .conjunction: ["Earth", "Jupiter", "Saturn"]
        case .transit: ["Sun", "Mercury", "Earth"]
        case .solar: ["Sun", "Moon", "Earth"]
        case .lunar: ["Sun", "Earth", "Moon"]
        }
    }

    var distanceScale: Float? {
        switch self {
        case .conjunction: 0.55
        case .transit: 4.20
        case .solar, .lunar: nil
        }
    }
}

private struct SolarCameraPose {
    let position: SIMD3<Float>
    let orientation: simd_quatf
    let viewport: CGSize
    let focalLength: CGFloat

    func project(_ world: SIMD3<Float>) -> (center: CGPoint, depth: CGFloat)? {
        let local = orientation.inverse.act(world - position)
        guard local.z < -0.06 else { return nil }
        let depth = CGFloat(-local.z)
        let scale = focalLength / depth
        return (CGPoint(x: viewport.width / 2 + CGFloat(local.x) * scale,
                        y: viewport.height / 2 - CGFloat(local.y) * scale), depth)
    }
}

private struct SolarProjection {
    let id: String
    let center: CGPoint
    let radius: CGFloat
    let depth: CGFloat
    let isMoon: Bool

    var frame: CGRect {
        let size = id == "Saturn" ? radius * 1.45 : radius
        return CGRect(x: center.x - size, y: center.y - radius, width: size * 2, height: radius * 2)
    }
}
