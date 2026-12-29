import SwiftUI

struct GravityExperimentContent: Decodable, Sendable {
    static let activityID = "experiment.gravity"

    struct Words: Decodable, Sendable {
        let title, prompt, clue, observation, explanation, discovery: String
    }

    struct SurfaceGravity: Decodable, Sendable {
        let earth, moon: Double
    }

    let source: URL
    let surfaceGravity: SurfaceGravity
    let es, en: Words

    func words(_ english: Bool) -> Words { english ? en : es }
}

private enum GravityPrediction: String, CaseIterable {
    case less, same, more

    func title(_ english: Bool) -> String {
        switch self {
        case .less: english ? "Less" : "Menos"
        case .same: english ? "The same" : "Igual"
        case .more: english ? "More" : "Más"
        }
    }
}

struct GravityExperimentView: View {
    let english: Bool

    @Environment(PlayerStore.self) private var players
    @State private var prediction: GravityPrediction?
    @State private var compared = false
    @State private var clueOpen = false

    private let content = Catalog.shared.experiment
    private var words: GravityExperimentContent.Words { content.words(english) }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                Text(words.title)
                    .font(.largeTitle.bold())
                    .accessibilityAddTraits(.isHeader)
                Text(words.prompt)
                diagram
                if compared { result } else { predict }
                DisclosureGroup(isExpanded: $clueOpen) {
                    Text(words.clue)
                        .padding(.top, 6)
                } label: {
                    Label(english ? "Clue" : "Pista", systemImage: "lightbulb")
                        .frame(minHeight: 44, alignment: .leading)
                }
                .accessibilityIdentifier("experiment.clue")
            }
            .padding(20)
            .frame(maxWidth: 620)
            .frame(maxWidth: .infinity)
        }
        .background(.background)
        .navigationTitle(english ? "What if…?" : "¿Y si…?")
        .navigationBarTitleDisplayMode(.inline)
    }

    private var diagram: some View {
        VStack(alignment: .leading, spacing: 12) {
            armDiagram
                .frame(width: 92, height: 62)
                .accessibilityHidden(true)
            Text(english
                ? "Weight diagram • The same rock and arm position"
                : "Esquema de peso • La misma roca y posición del brazo")
                .font(.subheadline)
                .foregroundStyle(.secondary)
            weightBar(english ? "Earth" : "Tierra", fraction: 1)
                .accessibilityIdentifier("experiment.earth")
            if compared {
                weightBar(english ? "Moon" : "Luna", fraction: content.surfaceGravity.moon / content.surfaceGravity.earth)
                    .accessibilityIdentifier("experiment.moon")
            }
        }
        .padding(14)
        .background(.quaternary.opacity(0.5), in: RoundedRectangle(cornerRadius: 16))
    }

    private var armDiagram: some View {
        Canvas { context, _ in
            let arm = Path { path in
                path.move(to: CGPoint(x: 19, y: 10))
                path.addLine(to: CGPoint(x: 19, y: 42))
                path.addQuadCurve(to: CGPoint(x: 29, y: 52), control: CGPoint(x: 19, y: 52))
                path.addLine(to: CGPoint(x: 73, y: 52))
            }
            let rock = Path { path in
                path.addLines([
                    CGPoint(x: 55, y: 43), CGPoint(x: 80, y: 43), CGPoint(x: 86, y: 35), CGPoint(x: 77, y: 25),
                    CGPoint(x: 63, y: 28), CGPoint(x: 53, y: 35),
                ])
                path.closeSubpath()
            }
            context.stroke(arm, with: .foreground, style: StrokeStyle(lineWidth: 13, lineCap: .round))
            context.fill(rock, with: .color(.orange))
        }
    }

    private func weightBar(_ name: String, fraction: Double) -> some View {
        let comparison = fraction == 1
            ? (english ? "Earth weight" : "Peso en la Tierra")
            : (english ? "About one-sixth of Earth weight" : "Cerca de un sexto del peso en la Tierra")
        return VStack(alignment: .leading, spacing: 10) {
            Text(name).font(.headline)
            Text(comparison)
                .font(.subheadline)
                .fixedSize(horizontal: false, vertical: true)
            GeometryReader { proxy in
                Capsule()
                    .fill(.quaternary)
                    .overlay(alignment: .leading) {
                        Capsule()
                            .fill(.orange)
                            .frame(width: proxy.size.width * fraction)
                    }
            }
            .frame(height: 8)
            .accessibilityHidden(true)
        }
        .accessibilityElement(children: .combine)
    }

    private var predict: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(english ? "I think it will weigh…" : "Creo que pesará…")
                .font(.headline)
            ForEach(GravityPrediction.allCases, id: \.self) { choice in
                Button {
                    prediction = choice
                } label: {
                    Label(choice.title(english), systemImage: choice == prediction ? "checkmark.circle.fill" : "circle")
                        .padding(.horizontal, 12)
                        .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
                        .background(.orange.opacity(choice == prediction ? 0.21 : 0.08), in: RoundedRectangle(cornerRadius: 12))
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(choice == prediction ? .isSelected : [])
                .accessibilityIdentifier("experiment.predict.\(choice.rawValue)")
            }
            Button {
                compared = true
                players.completeActivity(GravityExperimentContent.activityID)
                AccessibilityNotification.Announcement(words.observation).post()
            } label: {
                Text(english ? "Try it on the Moon" : "Probar en la Luna")
                    .frame(maxWidth: .infinity, minHeight: 44)
            }
            .buttonStyle(.borderedProminent)
            .disabled(prediction == nil)
            .accessibilityIdentifier("experiment.compare")
        }
    }

    private var result: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(words.observation)
                .font(.headline)
                .accessibilityIdentifier("experiment.result")
            Text(words.explanation)
            if prediction == .less {
                Text(english ? "That matches your prediction." : "Coincide con tu predicción.")
                    .foregroundStyle(.secondary)
            } else if let prediction {
                Text(english
                    ? "You predicted “\(prediction.title(true).lowercased())”. Compare the two bars."
                    : "Elegiste «\(prediction.title(false).lowercased())». Compara las dos barras.")
                    .foregroundStyle(.secondary)
            }
            Button {
                prediction = nil
                compared = false
                clueOpen = false
            } label: {
                Label(english ? "Back to Earth" : "Volver a la Tierra", systemImage: "arrow.counterclockwise")
                    .frame(maxWidth: .infinity, minHeight: 44)
            }
            .buttonStyle(.bordered)
            .accessibilityIdentifier("experiment.reset")
            Text(english ? "Gravity data from NASA" : "Datos de gravedad de la NASA")
                .font(.subheadline)
                .foregroundStyle(.secondary)
        }
    }
}
