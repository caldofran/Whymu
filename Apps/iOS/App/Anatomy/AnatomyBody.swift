import SwiftUI

// Orthographic body schematic for locating the right arm. The illustration uses
// original rounded segments with deliberately simplified proportions.
struct AnatomyBody: View {
    let english: Bool
    let openArm: () -> Void
    @State private var yaw: Double = 0
    @State private var zoom: Double = 1
    @GestureState private var dragRotation: Double = 0
    @GestureState private var pinchScale: Double = 1

    private static let zoomRange = 0.75...1.8
    private func t(_ es: String, _ en: String) -> String { english ? en : es }

    var body: some View {
        GeometryReader { geometry in
            let angle = yaw + dragRotation
            let segments = Self.projected(in: geometry.size, yaw: angle, zoom: clamped(zoom * pinchScale))
            Canvas { context, size in
                var grid = Path()
                for x in stride(from: 0.0, through: size.width, by: 24) {
                    grid.move(to: CGPoint(x: x, y: 0))
                    grid.addLine(to: CGPoint(x: x, y: size.height))
                }
                for y in stride(from: 0.0, through: size.height, by: 24) {
                    grid.move(to: CGPoint(x: 0, y: y))
                    grid.addLine(to: CGPoint(x: size.width, y: y))
                }
                context.stroke(grid, with: .color(ArmPalette.ink.opacity(0.07)))
                for segment in segments {
                    var line = Path()
                    line.move(to: segment.start)
                    line.addLine(to: segment.end)
                    let color = segment.rightArm ? ArmPalette.blue : ArmPalette.ink.opacity(0.37)
                    context.stroke(line, with: .color(color), style: StrokeStyle(lineWidth: segment.width + 2, lineCap: .round))
                    context.stroke(line, with: .color(segment.tint), style: StrokeStyle(lineWidth: segment.width, lineCap: .round))
                }
            }
            .contentShape(Rectangle())
            .onTapGesture { point in
                if segments.reversed().first(where: { $0.contains(point) })?.rightArm == true {
                    openArm()
                }
            }
            .gesture(DragGesture(minimumDistance: 12)
                .updating($dragRotation) { value, state, _ in state = Double(value.translation.width) / 100 }
                .onEnded { value in turn(Double(value.translation.width) / 100) })
            .simultaneousGesture(MagnifyGesture()
                .updating($pinchScale) { value, state, _ in state = Double(value.magnification) }
                .onEnded { value in zoom = clamped(zoom * Double(value.magnification)) })
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(t("Esquema del cuerpo. El brazo derecho está destacado.",
                                  "Body schematic. The right arm is highlighted."))
            .accessibilityIdentifier("anatomy.body.scene")
        }
        .background(ArmPalette.stage)
        .overlay(alignment: .topLeading) {
            Text(t("Esquema del cuerpo", "Body schematic"))
                .font(.subheadline.bold()).padding(.horizontal, 12).padding(.vertical, 8)
                .background(.white.opacity(0.92), in: Capsule())
                .padding(12)
                .accessibilityHidden(true)
                .allowsHitTesting(false)
        }
        .overlay(alignment: .bottom) {
            HStack(spacing: 0) {
                control("arrow.uturn.left", t("Girar a la izquierda", "Turn left"), "left", .leftArrow) { turn(-.pi / 4) }
                control("arrow.uturn.right", t("Girar a la derecha", "Turn right"), "right", .rightArrow) { turn(.pi / 4) }
                control("minus.magnifyingglass", t("Alejar", "Zoom out"), "out", "-") { zoom = clamped(zoom / 1.25) }
                    .disabled(zoom == Self.zoomRange.lowerBound)
                control("plus.magnifyingglass", t("Acercar", "Zoom in"), "in", "+") { zoom = clamped(zoom * 1.25) }
                    .disabled(zoom == Self.zoomRange.upperBound)
                control("arrow.counterclockwise", t("Restablecer", "Reset"), "reset", "r") { yaw = 0; zoom = 1 }
            }
            .background(.white.opacity(0.96), in: Capsule())
            .padding(.bottom, 12)
        }
        .clipShape(RoundedRectangle(cornerRadius: 26))
    }

    private func turn(_ angle: Double) { yaw = (yaw + angle).truncatingRemainder(dividingBy: 2 * .pi) }

    private func clamped(_ value: Double) -> Double {
        min(Self.zoomRange.upperBound, max(Self.zoomRange.lowerBound, value))
    }

    private func control(_ icon: String, _ title: String, _ id: String, _ key: KeyEquivalent,
                         run: @escaping () -> Void) -> some View {
        Button(action: run) {
            Image(systemName: icon).font(.headline).frame(width: 44, height: 46)
                .contentShape(Rectangle())
        }
        .accessibilityLabel(title)
        .accessibilityIdentifier("anatomy.body." + id)
        .keyboardShortcut(key, modifiers: [])
    }

    private struct Segment {
        let start: SIMD3<Double>
        let end: SIMD3<Double>
        let width: Double
        let rightArm: Bool

        init(_ start: SIMD3<Double>, _ end: SIMD3<Double>, _ width: Double, rightArm: Bool = false) {
            self.start = start
            self.end = end
            self.width = width
            self.rightArm = rightArm
        }
    }

    private struct Projected {
        let start, end: CGPoint
        let width: CGFloat
        let depth: Double
        let rightArm: Bool

        var tint: Color { rightArm ? Color(red: 0.48, green: 0.66, blue: 0.95) : Color(red: 0.73, green: 0.82, blue: 0.86) }

        func contains(_ point: CGPoint) -> Bool {
            let dx = end.x - start.x
            let dy = end.y - start.y
            let projection = ((point.x - start.x) * dx + (point.y - start.y) * dy) / (dx * dx + dy * dy)
            let along = min(1, max(0, projection))
            let distance = hypot(point.x - start.x - along * dx, point.y - start.y - along * dy)
            return distance <= max(width / 2, rightArm ? 22 : 0)
        }
    }

    private static let segments: [Segment] = [
        Segment([0, -0.49, 0], [0, -0.44, 0], 0.146),                 // head
        Segment([0, -0.38, 0], [0, -0.31, 0], 0.074),                 // neck
        Segment([0, -0.235, 0], [0, -0.14, 0], 0.252),                // torso
        Segment([0, -0.12, -0.022], [0, 0.01, -0.022], 0.205),        // waist
        Segment([0, 0.01, -0.025], [0, 0.04, -0.025], 0.225),         // pelvis
        Segment([-0.067, 0.06, -0.02], [-0.081, 0.236, 0.013], 0.12),
        Segment([0.067, 0.06, -0.02], [0.081, 0.236, 0.013], 0.12),
        Segment([-0.081, 0.236, 0.013], [-0.101, 0.429, -0.014], 0.087),
        Segment([0.081, 0.236, 0.013], [0.101, 0.429, -0.014], 0.087),
        Segment([-0.101, 0.447, -0.014], [-0.106, 0.457, 0.067], 0.079),
        Segment([0.101, 0.447, -0.014], [0.106, 0.457, 0.067], 0.079),
        Segment([0.147, -0.267, 0.015], [0.209, -0.105, 0.023], 0.095),
        Segment([0.209, -0.105, 0.023], [0.237, 0.03, 0.041], 0.075),
        Segment([0.237, 0.031, 0.041], [0.247, 0.076, 0.047], 0.062),
        Segment([-0.147, -0.267, 0.015], [-0.209, -0.105, 0.023], 0.095, rightArm: true),
        Segment([-0.209, -0.105, 0.023], [-0.237, 0.03, 0.041], 0.075, rightArm: true),
        Segment([-0.237, 0.031, 0.041], [-0.247, 0.076, 0.047], 0.062, rightArm: true),
    ]

    private static func projected(in size: CGSize, yaw: Double, zoom: Double) -> [Projected] {
        let scale = min(size.width * 1.35, (size.height - 98) * 0.9) * zoom
        let center = CGPoint(x: size.width / 2, y: (size.height - 26) / 2)
        let cosine = cos(yaw)
        let sine = sin(yaw)
        func point(_ vector: SIMD3<Double>) -> CGPoint {
            CGPoint(x: center.x + (vector.x * cosine - vector.z * sine) * scale,
                    y: center.y + vector.y * scale)
        }
        return segments.map { segment in
            let middle = (segment.start + segment.end) / 2
            return Projected(start: point(segment.start), end: point(segment.end), width: segment.width * scale,
                             depth: middle.x * sine + middle.z * cosine, rightArm: segment.rightArm)
        }.sorted { $0.depth < $1.depth }
    }
}
