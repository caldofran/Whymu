import SwiftUI

struct PlieguePaper: View {
    @Environment(\.horizontalSizeClass) private var sizeClass

    // Keep these dimensions and full-screen centering in sync with the launch storyboard.
    nonisolated static func side(for sizeClass: UserInterfaceSizeClass?) -> CGFloat {
        sizeClass == .regular ? 180 : 120
    }

    var body: some View {
        let side = Self.side(for: sizeClass)
        Image("PlieguePaper")
            .renderingMode(.original)
            .resizable()
            .frame(width: side, height: side)
            .accessibilityHidden(true)
    }
}

// Resolve the landing in the overlay's coordinates, including after a rotation.
struct PliegueLanding: PreferenceKey {
    static let defaultValue: Anchor<CGRect>? = nil

    static func reduce(value: inout Anchor<CGRect>?, nextValue: () -> Anchor<CGRect>?) {
        value = nextValue() ?? value
    }
}

struct PliegueEntrance: View {
    let landing: Anchor<CGRect>?
    let english: Bool
    let finish: () -> Void

    @Environment(\.scenePhase) private var phase
    @State private var start: TimeInterval?
    @State private var ready = false

    var body: some View {
        Button(action: finish) {
            GeometryReader { proxy in
                let bounds = CGRect(origin: .zero, size: proxy.size)
                let target = landing.map { proxy[$0] } ?? .zero
                TimelineView(.animation(paused: start == nil || phase != .active)) { _ in
                    let elapsed = start.map { CACurrentMediaTime() - $0 } ?? 0
                    let pose = EntrancePose(seconds: elapsed, bounds: bounds, target: target)
                    ZStack {
                        MuseumStyle.wall
                            .ignoresSafeArea()
                            .opacity(1 - pose.reveal)
                        PliegueCanvas(fold: pose.fold, entrance: pose, onFirstFrame: { ready = true })
                            .frame(width: pose.width, height: pose.canvasHeight)
                            .scaleEffect(pose.scale)
                            .rotationEffect(.radians(pose.bank))
                            .position(pose.center)
                        PlieguePaper().opacity(pose.artworkOpacity)
                    }
                }
            }
            .contentShape(Rectangle())
        }
        .ignoresSafeArea()
        .buttonStyle(.plain)
        .accessibilityLabel(english ? "Skip Pliegue’s flight" : "Saltar el vuelo de Pliegue")
        .accessibilityIdentifier("museum.entrance.skip")
        .keyboardShortcut(.cancelAction)
        .task(id: phase == .active ? ready : nil) {
            guard phase == .active else { return }
            let now = CACurrentMediaTime()
            let origin = start ?? now
            // Wait for the first drawn frame, but still enter if the renderer never starts.
            if ready { start = origin }
            do {
                try await Task.sleep(for: .seconds(max(0, EntrancePose.duration - (now - origin))))
                finish()
            } catch { }
        }
    }
}

struct EntrancePose {
    static let duration = 2.65
    let artworkOpacity: Double
    let takeoff: Double
    let fold: Double
    let wingBeat: Double
    let reveal: Double
    let width: CGFloat
    var canvasHeight: CGFloat { width * 160 / 212 }
    let center: CGPoint
    let scale: CGFloat
    let bank: Double
    let lift: Double

    init(seconds: Double, bounds: CGRect, target: CGRect) {
        func ease(_ from: Double, _ to: Double) -> Double {
            let t = min(1, max(0, (seconds - from) / (to - from)))
            return t * t * (3 - 2 * t)
        }

        // Match the flat launch sheet before tilting and lifting it into the scene.
        artworkOpacity = 1 - ease(0, 0.16)
        takeoff = ease(0.16, 0.55)
        fold = 1 - min(1, max(0, (seconds - 0.34) / 1.41))
        reveal = ease(1.76, 2.46)
        let flight = ease(1.83, Self.duration)
        lift = 4 * flight * (1 - flight)
        wingBeat = pow(sin(2 * .pi * ease(1.55, 2.58)), 2)
        bank = -0.15 * lift + 0.09 * wingBeat

        // Keep the SceneKit drawable at one resolution throughout the flight.
        width = max(1, min(580, bounds.width * 0.92, bounds.height * 0.84))
        let visible = !target.isEmpty && bounds.contains(target)
        let end = visible ? target : CGRect(x: bounds.maxX + width / 2, y: bounds.minY, width: 0, height: 0)
        scale = 1 + (end.width / width - 1) * flight
        center = CGPoint(x: bounds.midX + (end.midX - bounds.midX) * flight,
                         y: bounds.midY + (end.midY - bounds.midY) * flight - width * 0.16 * lift)
    }
}
