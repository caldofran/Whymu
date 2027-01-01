import SwiftUI

struct LessonModel: View {
    let lesson: LessonID
    let position: Double
    let covered: Bool
    let english: Bool
    var onMove: ((Double) -> Void)?

    @ViewBuilder var body: some View {
        switch lesson {
        case .home:
            HomeScene(position: position, covered: covered, english: english, interactive: onMove != nil) { onMove?($0) }
        }
    }
}

struct ModelControl: View {
    let lesson: LessonID
    let attempt: LessonAttempt
    let english: Bool
    let move: (Double) -> Void

    var body: some View {
        HStack(spacing: 8) {
            step(-1)
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 8) { stops }
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 109))], spacing: 8) { stops }
            }
            step(1)
        }
        .font(Lab.font("meta"))
        .buttonStyle(.plain)
    }

    private func step(_ delta: Int) -> some View {
        let back = delta < 0
        return Button {
            move(HomeModel.wrapped(attempt.position + Double(delta)))
        } label: {
            Image(systemName: back ? "chevron.left" : "chevron.right")
                .frame(width: 48, height: 48)
                .background(Lab.raised, in: Circle())
                .overlay(Circle().strokeBorder(Lab.controlEdge))
        }
        .keyboardShortcut(back ? .leftArrow : .rightArrow, modifiers: [])
        .accessibilityLabel(back ? (english ? "Quarter turn back" : "Retroceder un cuarto de vuelta") :
                                (english ? "Quarter turn forward" : "Avanzar un cuarto de vuelta"))
        .accessibilityIdentifier(back ? "lesson.previous" : "lesson.next")
    }

    private var stops: some View {
        ForEach(0..<4) { index in
            let selected = Double(index) == attempt.position
            let name = lesson.words(english).stops[index]
            let text = attempt.covered ? ["←", "↓", "→", "↑"][index] : name
            Button { move(Double(index)) } label: {
                Text(text)
                    .padding(.horizontal, 8)
                    .frame(maxWidth: .infinity, minHeight: 48)
                    .foregroundStyle(selected ? Lab.action : Lab.label)
                    .background(selected ? Lab.selection : Lab.surface, in: Capsule())
                    .overlay(Capsule().strokeBorder(selected ? Lab.action : Lab.controlEdge, lineWidth: selected ? 2.5 : 1))
            }
            .accessibilityLabel(attempt.covered ? housePosition(index) : name)
            .accessibilityAddTraits(selected ? .isSelected : [])
            .accessibilityIdentifier("lesson.stop.\(index)")
        }
    }

    private func housePosition(_ index: Int) -> String {
        english ? ["House on left", "House below", "House on right", "House above"][index]
            : ["Casa a la izquierda", "Casa abajo", "Casa a la derecha", "Casa arriba"][index]
    }
}
