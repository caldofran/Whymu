import SwiftUI

struct AnatomyRoom: View {
    let exit: () -> Void
    let profiles: () -> Void

    @AppStorage("english") private var english = false
    @Environment(PlayerStore.self) private var players
    @Environment(\.scenePhase) private var phase
    @State private var viewingArm: Bool
    @State private var reader = Narrator()
    @State private var drafts: [UUID: AnatomyDraft] = [:]
    @State private var guest = AnatomyDraft()

    private static let room = "anatomy"

    private struct PendingAngle: Equatable {
        let owner: UUID?
        let angle: Double
    }

    init(openArm: Bool, exit: @escaping () -> Void, profiles: @escaping () -> Void) {
        _viewingArm = State(initialValue: openArm)
        self.exit = exit
        self.profiles = profiles
    }

    private var owner: UUID? { players.activeProfile?.id }

    private var draft: Binding<AnatomyDraft> {
        guard let owner else { return $guest }
        let initial = AnatomyDraft(angle: players.armAngle)
        return Binding(get: {
            var value = drafts[owner] ?? initial
            if owner == self.owner { value.receiveSavedAngle(players.armAngle) }
            return value
        }, set: { drafts[owner] = $0 })
    }

    private var depth: Binding<LearningDepth> {
        Binding(get: { players.depth(for: Self.room) }, set: { option in
            writeProgress { players.setDepth(option, for: Self.room) }
        })
    }

    private func t(_ es: String, _ en: String) -> String { english ? en : es }

    var body: some View {
        let visitOwner = owner
        let current = draft
        let arm = Binding(get: { current.wrappedValue.arm }, set: { current.wrappedValue.inspect($0) })
        let pending = current.wrappedValue.arm.isPlaying ? nil : current.wrappedValue.pendingAngle.map {
            PendingAngle(owner: visitOwner, angle: $0)
        }
        Group {
            if viewingArm {
                let observation = Catalog.shared.anatomy.describe(current.wrappedValue.arm, english: english)
                ArmExplorer(english: english, state: arm, playbackOwner: visitOwner,
                            observation: observation) {
                    navigation(arm: true)
                } learning: {
                    AnatomyLearning(english: english, depth: depth, challenge: current.challenge, arm: arm,
                                    reader: reader, alreadyCompleted: players.hasCompleted(AnatomyChallenge.activityID)) {
                        if !players.hasCompleted(AnatomyChallenge.activityID) {
                            writeProgress { players.completeActivity(AnatomyChallenge.activityID) }
                        }
                    }
                }
            } else {
                overview
            }
        }
        .foregroundStyle(ArmPalette.ink)
        .buttonStyle(.plain)
        .onKeyPress(.escape) {
            pauseAndSave()
            exit()
            return .handled
        }
        .preferredColorScheme(.light)
        .environment(\.locale, Locale(identifier: english ? "en" : "es"))
        .onChange(of: owner) { old, _ in
            if let old { drafts[old]?.arm.pause() }
            reader.stop()
        }
        .onChange(of: phase) { if phase != .active { pauseAndSave() } }
        .onDisappear {
            if visitOwner == owner { pauseAndSave() }
            else { reader.stop() }
        }
        .task(id: pending) {
            guard let pending else { return }
            do { try await Task.sleep(for: .milliseconds(400)) }
            catch { return }
            saveAngle(pending)
        }
    }

    private func writeProgress(_ update: () -> Void) {
        let hadExplorer = owner != nil
        update()
        if !hadExplorer, let owner {
            // A first progress write creates the default explorer.
            drafts[owner] = guest
            guest = AnatomyDraft()
        }
    }

    private func saveAngle(_ pending: PendingAngle) {
        guard pending.owner == owner, draft.wrappedValue.pendingAngle == pending.angle else { return }
        writeProgress { players.saveArmAngle(pending.angle) }
        if players.armAngle == pending.angle {
            draft.wrappedValue.acknowledgeSavedAngle()
        }
    }

    private func pauseAndSave() {
        let current = draft
        current.wrappedValue.arm.pause()
        if let angle = current.wrappedValue.pendingAngle {
            saveAngle(PendingAngle(owner: owner, angle: angle))
        }
        reader.stop()
    }

    private func navigation(arm: Bool) -> some View {
        Group {
            Button {
                pauseAndSave()
                exit()
            } label: {
                ViewThatFits(in: .horizontal) {
                    Label(t("Museo", "Museum"), systemImage: "door.left.hand.open")
                        .font(.headline).padding(.horizontal, 12)
                    Image(systemName: "door.left.hand.open")
                        .font(.title3.bold()).frame(width: 44)
                }
                .frame(minHeight: 44)
                .background(.white.opacity(0.65), in: Capsule())
            }
            .accessibilityLabel(t("Volver a la entrada", "Return to the entrance"))
            .accessibilityIdentifier("museum.return")
            .keyboardShortcut("[", modifiers: .command)
            if arm {
                navButton("figure.stand", t("Volver al cuerpo", "Back to the body"), id: "anatomy.body.return") {
                    pauseAndSave()
                    viewingArm = false
                }
            }
            Spacer(minLength: 0)
            navButton("person.crop.circle", t("Perfiles", "Profiles"), id: "profiles") {
                pauseAndSave()
                profiles()
            }
            Button {
                draft.wrappedValue.arm.pause()
                reader.stop()
                english.toggle()
            } label: {
                Text(english ? "ES" : "EN").font(.headline)
                    .frame(minWidth: 48, minHeight: 44)
                    .background(.white.opacity(0.65), in: Capsule())
            }
            .accessibilityLabel(t("Cambiar a inglés", "Switch to Spanish"))
            .accessibilityIdentifier("language")
        }
    }

    private func navButton(_ icon: String, _ title: String, id: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Label(title, systemImage: icon)
                .labelStyle(.iconOnly)
                .font(.title3.bold())
                .frame(width: 44, height: 44)
                .background(.white.opacity(0.65), in: Circle())
        }
        .accessibilityIdentifier(id)
    }

    private var overview: some View {
        GeometryReader { geometry in
            let wide = geometry.size.width >= 700 && geometry.size.height >= 400
            let margin: CGFloat = wide ? 32 : 16
            VStack(spacing: 12) {
                HStack(spacing: 10) { navigation(arm: false) }
                    .padding(.horizontal, margin)
                ScrollView {
                    let layout = wide
                        ? AnyLayout(HStackLayout(alignment: .top, spacing: 32))
                        : AnyLayout(VStackLayout(alignment: .leading, spacing: 20))
                    layout {
                        introduction.frame(maxWidth: wide ? 300 : .infinity, alignment: .leading)
                        AnatomyBody(english: english) { viewingArm = true }
                            .frame(height: wide ? min(620, geometry.size.height - 84) : max(330, min(440, geometry.size.width)))
                    }
                    .padding(.horizontal, margin)
                    .padding(.bottom, 16)
                }
            }
            .padding(.top, 12)
        }
        .background(ArmPalette.paper.ignoresSafeArea())
    }

    private var introduction: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text(t("Anatomía", "Anatomy"))
                .font(.custom("Georgia-Bold", size: 44, relativeTo: .largeTitle))
                .accessibilityAddTraits(.isHeader)
            Text(t("¿Qué se mueve cuando doblas el codo?", "What moves when you bend your elbow?"))
                .font(.title2.bold())
            Text(t("Toca el brazo destacado en el esquema o ábrelo aquí. El resto del cuerpo solo aparece como referencia.",
                   "Tap the highlighted arm on the schematic or open it here. The rest of the body is shown for orientation."))
            Button { viewingArm = true } label: {
                HStack {
                    Text(t("Brazo derecho", "Right arm"))
                    Spacer(minLength: 4)
                    Image(systemName: "arrow.right")
                }
                .font(.headline)
                .padding(.horizontal, 14)
                .frame(minHeight: 48)
                .foregroundStyle(.white)
                .background(ArmPalette.blue, in: RoundedRectangle(cornerRadius: 16))
            }
            .accessibilityIdentifier("anatomy.arm.open")
        }
    }
}

struct AnatomyDraft {
    var arm = ArmState()
    var challenge = AnatomyChallenge()
    private var savedAngle: Float = 0

    init(angle: Double = 0) { receiveSavedAngle(angle) }

    var pendingAngle: Double? {
        arm.flexion == savedAngle ? nil : Double(arm.flexion)
    }

    mutating func receiveSavedAngle(_ angle: Double) {
        guard pendingAngle == nil, arm.flexion != Float(angle) else { return }
        arm.setFlexion(Float(angle))
        acknowledgeSavedAngle()
        challenge.clearReference()
    }

    mutating func acknowledgeSavedAngle() {
        savedAngle = arm.flexion
    }

    mutating func inspect(_ editedArm: ArmState) {
        arm = editedArm
        challenge.observe(arm)
    }
}
