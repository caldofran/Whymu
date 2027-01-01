import SwiftUI

struct FindingCard: View {
    let lesson: LessonID
    let evidence: LessonEvidence
    let english: Bool
    let height: CGFloat
    var sharing = false
    @State private var reference = false

    var body: some View {
        let words = lesson.words(english)
        let position = reference ? evidence.reference : evidence.result
        VStack(spacing: 16) {
            ExperimentCanvas(label: words.stops[Int(position)], caption: words.caption, reset: nil, english: english) {
                LessonModel(lesson: lesson, position: position, covered: false, english: english)
            }
            .frame(height: height)
            Button {
                reference.toggle()
            } label: {
                Label(english ? "Compare the two noons" : "Comparar los dos mediodías",
                      systemImage: "arrow.left.arrow.right")
            }
            .buttonStyle(LabButtonStyle())
            .accessibilityIdentifier(sharing ? "lesson.compare" : "lesson.evidence")
        }
        .frame(maxWidth: .infinity)
    }
}

struct ShowFinding: View {
    let lesson: LessonID
    let evidence: LessonEvidence
    let english: Bool
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        let words = lesson.words(english)
        GeometryReader { proxy in
            ScrollView {
                VStack(spacing: 20) {
                    Button { dismiss() } label: {
                        Label(english ? "Finding" : "Hallazgo", systemImage: "arrow.left")
                    }
                    .buttonStyle(LabButtonStyle())
                    .keyboardShortcut(.cancelAction)
                    .accessibilityIdentifier("lesson.return")
                    .frame(maxWidth: .infinity, alignment: .leading)
                    Text(words.show).font(Lab.font("section"))
                    FindingCard(lesson: lesson, evidence: evidence, english: english,
                                height: max(330, min(proxy.size.height - 288, 610)), sharing: true)
                }
                .padding(24)
                .frame(maxWidth: 980)
                .frame(maxWidth: .infinity)
            }
        }
        .foregroundStyle(Lab.label)
        .background(Lab.canvas.ignoresSafeArea())
        .preferredColorScheme(.dark)
    }
}
