import SwiftUI

struct AnatomyLearning: View {
    let english: Bool
    @Binding var depth: LearningDepth
    @Binding var challenge: AnatomyChallenge
    @Binding var arm: ArmState
    let reader: Narrator
    let alreadyCompleted: Bool
    let completed: () -> Void

    private var content: AnatomyContent { Catalog.shared.anatomy }
    private var copy: AnatomyContent.Words { content.words(english) }
    private func t(_ es: String, _ en: String) -> String { english ? en : es }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Menu {
                ForEach(LearningDepth.allCases, id: \.self) { option in
                    Button {
                        depth = option
                    } label: {
                        Label(depthTitle(option), systemImage: depth == option ? "checkmark.circle.fill" : "circle")
                    }
                    .accessibilityIdentifier("anatomy.depth." + option.rawValue)
                }
            } label: {
                HStack {
                    Text(depthTitle(depth))
                    Spacer()
                    Image(systemName: "chevron.up.chevron.down")
                }
                .font(.headline)
                .padding(.horizontal, 12)
                .frame(minHeight: 44)
                .background(.white.opacity(0.8), in: RoundedRectangle(cornerRadius: 12))
            }
            .accessibilityLabel(t("Nivel de explicación", "Learning depth"))
            .accessibilityValue(depthTitle(depth))
            .accessibilityIdentifier("anatomy.depth")

            if let lesson = copy.depths[depth.rawValue] {
                Text(lesson.prompt).accessibilityIdentifier("anatomy.depth.prompt")
            }
            if let selected = arm.selected, let detail = copy.parts[selected.rawValue] {
                Text(detail).accessibilityIdentifier("anatomy.part.fact")
            }
            speaker(readingText, id: "anatomy.narration")

            Divider()
            challengePanel
        }
        .padding(12)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(.white.opacity(0.52), in: RoundedRectangle(cornerRadius: 18))
        .onChange(of: depth) { reader.stop() }
        .onChange(of: arm.selected) { reader.stop() }
        .onChange(of: challenge.step) { reader.stop() }
        .onChange(of: challenge.isPaused) { reader.stop() }
    }

    private func depthTitle(_ option: LearningDepth) -> String {
        copy.depths[option.rawValue]?.title ?? option.rawValue.capitalized
    }

    private var readingText: String {
        let detail = arm.selected.flatMap { copy.parts[$0.rawValue] }
        return [copy.depths[depth.rawValue]?.prompt, detail].compactMap { $0 }.joined(separator: " ")
    }

    private var challengePanel: some View {
        VStack(alignment: .leading, spacing: 8) {
            if challenge.isPaused {
                action(t("Continuar reto", "Resume challenge"), id: "anatomy.challenge.resume") {
                    challenge.togglePause()
                }
                skip
            } else {
                switch challenge.step {
                case .ready:
                    action(alreadyCompleted ? t("Repetir reto", "Replay challenge") : t("Probar un reto", "Try a challenge"),
                           id: "anatomy.challenge.start") {
                        challenge.start()
                    }
                case .predict:
                    challengeTitle
                    Text(copy.challenge.prediction).accessibilityIdentifier("anatomy.challenge.prediction")
                    speaker(challengeReading(copy.challenge.prediction, includesOptions: true), id: "anatomy.challenge.narration")
                    choices(id: "anatomy.challenge.predict") { challenge.predict($0, arm: arm) }
                    guidance
                case .observe(let prediction):
                    challengeTitle
                    Text(t("Tu predicción", "Your prediction")).font(.caption.bold())
                    Text(optionTitle(prediction)).font(.callout)
                    Text(copy.challenge.observation).accessibilityIdentifier("anatomy.challenge.observation")
                    poseButton(t("Ver postura inicial", "Show starting pose"), id: "start", angle: 0)
                    poseButton(t("Ver codo doblado", "Show bent elbow"), id: "bent", angle: 60)
                    if challenge.comparedPoses {
                        Text(copy.challenge.question).font(.headline)
                        speaker(challengeReading(copy.challenge.observation + " " + copy.challenge.question,
                                                 includesOptions: true), id: "anatomy.challenge.narration")
                        choices(id: "anatomy.challenge.check") { guess in
                            if challenge.check(guess, answer: content.answer) { completed() }
                        }
                    } else {
                        speaker(challengeReading(copy.challenge.observation), id: "anatomy.challenge.narration")
                    }
                    guidance
                case .retry:
                    challengeTitle
                    Text(copy.challenge.retry).accessibilityIdentifier("anatomy.challenge.feedback")
                    action(t("Volver a probar", "Try again"), id: "anatomy.challenge.retry") { challenge.retry() }
                    speaker(challengeReading(copy.challenge.retry), id: "anatomy.challenge.narration")
                    guidance
                case .explain:
                    Label(t("Descubrimiento guardado", "Discovery saved"), systemImage: "checkmark.seal.fill")
                        .font(.headline)
                    Text(copy.challenge.explanation).accessibilityIdentifier("anatomy.challenge.explanation")
                    speaker(copy.challenge.explanation, id: "anatomy.challenge.narration")
                    action(t("Repetir reto", "Replay challenge"), id: "anatomy.challenge.replay") { challenge.start() }
                    action(t("Seguir explorando", "Keep exploring"), id: "anatomy.challenge.close") {
                        challenge = AnatomyChallenge()
                    }
                }
            }
        }
    }

    private var challengeTitle: some View {
        Text(copy.challenge.title).font(.title3.bold())
            .accessibilityAddTraits(.isHeader)
    }

    private func optionTitle(_ option: AnatomyContent.Prediction) -> String {
        copy.challenge.options[option.rawValue] ?? option.rawValue
    }

    private func challengeReading(_ text: String, includesOptions: Bool = false) -> String {
        var sentences = [text]
        if includesOptions {
            sentences += AnatomyContent.Prediction.allCases.map { optionTitle($0) + "." }
        }
        if challenge.showsClue { sentences.append(copy.challenge.clue) }
        return sentences.joined(separator: " ")
    }

    private func choices(id: String, select: @escaping (AnatomyContent.Prediction) -> Void) -> some View {
        ForEach(AnatomyContent.Prediction.allCases, id: \.self) { option in
            action(optionTitle(option), id: id + "." + option.rawValue) { select(option) }
        }
    }

    private func poseButton(_ title: String, id: String, angle: Float) -> some View {
        action(title, id: "anatomy.challenge.pose." + id) {
            var pose = arm
            pose.showBones()
            pose.setFlexion(angle)
            arm = pose
        }
    }

    private var guidance: some View {
        Group {
            action(challenge.showsClue ? t("Ocultar pista", "Hide clue") : t("Ver una pista", "Show a clue"),
                   id: "anatomy.challenge.clue") { challenge.showsClue.toggle() }
            if challenge.showsClue { Text(copy.challenge.clue).accessibilityIdentifier("anatomy.challenge.hint") }
            action(t("Pausar reto", "Pause challenge"), id: "anatomy.challenge.pause") { challenge.togglePause() }
            skip
        }
    }

    private var skip: some View {
        action(t("Saltar reto", "Skip challenge"), id: "anatomy.challenge.skip") { challenge = AnatomyChallenge() }
    }

    private func speaker(_ text: String, id: String) -> some View {
        Button { reader.read(text, english: english) } label: {
            Label(t("Escuchar", "Listen"), systemImage: "speaker.wave.2")
                .font(.subheadline.bold()).frame(minHeight: 44, alignment: .leading)
        }
        .accessibilityHint(t("Pulsa otra vez para parar", "Tap again to stop"))
        .accessibilityIdentifier(id)
    }

    private func action(_ title: String, id: String, run: @escaping () -> Void) -> some View {
        Button(action: run) {
            Text(title).font(.subheadline.bold())
                .padding(.horizontal, 10).frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
                .contentShape(Rectangle())
                .background(ArmPalette.stage, in: RoundedRectangle(cornerRadius: 10))
        }
        .accessibilityIdentifier(id)
    }
}
