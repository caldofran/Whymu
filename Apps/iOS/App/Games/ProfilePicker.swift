import SwiftUI

struct ProfilePicker: View {
    let english: Bool
    @Environment(PlayerStore.self) private var players
    @Environment(\.dismiss) private var dismiss
    @State private var draft: ProfileDraft?

    var body: some View {
        // Keep the keyboard in the same presentation while returning to the crew.
        if let original = draft {
            ProfileEditor(english: english, draft: original, dismiss: { draft = nil }) { edited in
                players.saveProfile(id: edited.profileID, name: edited.name, avatar: edited.avatar)
                AppFeedback.tap()
            }
        } else {
            crew
        }
    }

    private var crew: some View {
        VStack(spacing: 0) {
            GameHeader(title: english ? "Crew" : "Tripulación", english: english, dismiss: { dismiss() })
            ScrollView {
                VStack(alignment: .leading, spacing: 22) {
                    activeCard
                    roster
                    if let profile = players.activeProfile, !profile.medals.isEmpty {
                        medals(profile)
                    }
                    if players.supportsCloudSync { cloudCard }
                    if players.localSaveFailed {
                        Label(english ? "This device could not save your progress." : "Este dispositivo no pudo guardar tu progreso.",
                              systemImage: "exclamationmark.triangle")
                            .foregroundStyle(GameTheme.coral)
                    }
                }
                .frame(maxWidth: 760)
                .padding(18)
                .frame(maxWidth: .infinity)
            }
        }
        .background { GameBackdrop() }
        .foregroundStyle(.white)
        .preferredColorScheme(.dark)
    }

    private var activeCard: some View {
        let profile = players.activeProfile
        let name = profile?.displayName(english: english) ?? (english ? "Explorer" : "Explorador")
        let level = profile?.level ?? 1
        return VStack(alignment: .leading, spacing: 14) {
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 12) { identity(name: name, level: level) }
                VStack(alignment: .leading, spacing: 12) { identity(name: name, level: level) }
            }
            GameProgress(count: profile?.levelSteps ?? 0, total: 5, tint: GameTheme.cyan,
                         label: english ? "Progress to the next level" : "Progreso hacia el siguiente nivel")
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 14) { stats(profile) }
                VStack(alignment: .leading, spacing: 8) { stats(profile) }
            }
        }
        .padding(18)
        .frame(maxWidth: .infinity, alignment: .leading)
        .modifier(GamePanel(tint: GameTheme.cyan))
    }

    @ViewBuilder
    private func identity(name: String, level: Int) -> some View {
        Text(players.avatar)
            .font(.largeTitle)
            .frame(width: 64, height: 64)
            .background(GameTheme.cyan.opacity(0.13), in: Circle())
            .accessibilityHidden(true)
        VStack(alignment: .leading, spacing: 4) {
            GameHeading(title: name)
            Text(english ? "Level \(level)" : "Nivel \(level)")
                .font(.system(.subheadline, design: .rounded, weight: .bold))
                .foregroundStyle(GameTheme.cyan)
        }
    }

    @ViewBuilder
    private func stats(_ profile: ExplorerProfile?) -> some View {
        let discoveries = profile?.discoveries.count ?? 0
        let stars = profile?.stars.count ?? 0
        let medals = profile?.medals.count ?? 0
        Label(discoveries == 1 ? (english ? "1 discovery" : "1 descubrimiento") :
                (english ? "\(discoveries) discoveries" : "\(discoveries) descubrimientos"), systemImage: "globe.americas")
        Label(stars == 1 ? (english ? "1 star" : "1 estrella") :
                (english ? "\(stars) stars" : "\(stars) estrellas"), systemImage: "star.fill")
        Label(medals == 1 ? (english ? "1 medal" : "1 medalla") :
                (english ? "\(medals) medals" : "\(medals) medallas"), systemImage: "medal.fill")
    }

    private var roster: some View {
        VStack(alignment: .leading, spacing: 12) {
            GameHeading(title: english ? "Explorers" : "Exploradores")
            if players.profiles.isEmpty {
                Text(english ? "Give each explorer their own stars and discoveries." : "Cada explorador puede tener sus propias estrellas y descubrimientos.")
                    .foregroundStyle(GameTheme.soft)
            }
            ForEach(players.profiles) { profile in
                profileRow(profile)
            }
            Button {
                draft = ProfileDraft()
            } label: {
                Label(english ? "Add explorer" : "Añadir explorador", systemImage: "person.badge.plus")
            }
            .buttonStyle(GameActionStyle(tint: GameTheme.cyan, prominent: true))
        }
    }

    private func profileRow(_ profile: ExplorerProfile) -> some View {
        let active = players.activeProfile?.id == profile.id
        return HStack(spacing: 8) {
            Button {
                players.select(profile.id)
                AppFeedback.tap()
            } label: {
                HStack(spacing: 12) {
                    Text(profile.avatar)
                        .font(.title2)
                        .accessibilityHidden(true)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(profile.displayName(english: english))
                            .font(.system(.body, design: .rounded, weight: .bold))
                            .foregroundStyle(.white)
                        Text(english ? "Level \(profile.level)" : "Nivel \(profile.level)")
                            .font(.subheadline)
                            .foregroundStyle(GameTheme.soft)
                    }
                    Spacer(minLength: 4)
                    Image(systemName: active ? "checkmark.circle.fill" : "circle")
                        .foregroundStyle(active ? GameTheme.cyan : GameTheme.soft)
                        .accessibilityHidden(true)
                }
                .padding(10)
                .frame(minHeight: 52)
                .contentShape(Rectangle())
            }
            .buttonStyle(GamePressStyle())
            .accessibilityAddTraits(active ? .isSelected : [])
            Button {
                draft = ProfileDraft(profileID: profile.id, name: profile.name, avatar: profile.avatar)
            } label: {
                Image(systemName: "pencil")
            }
            .buttonStyle(GameActionStyle(tint: GameTheme.violet))
            .accessibilityLabel(english ? "Edit \(profile.displayName(english: english))" : "Editar a \(profile.displayName(english: english))")
        }
        .padding(.trailing, 8)
        .modifier(GamePanel(tint: active ? GameTheme.cyan : GameTheme.violet))
    }

    private func medals(_ profile: ExplorerProfile) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            GameHeading(title: english ? "Medals" : "Medallas")
            LazyVGrid(columns: GameTheme.columns(190), spacing: 12) {
                ForEach(Adventure.allCases.filter { profile.medals.contains($0.id) }) { adventure in
                    medal(adventure.title(english), glyph: adventure.glyph, tint: adventure.tint)
                }
                if profile.medals.contains("field") {
                    medal(english ? "Field explorer" : "Exploración espacial", glyph: "scope", tint: GameTheme.gold)
                }
            }
        }
    }

    private func medal(_ title: String, glyph: String, tint: Color) -> some View {
        HStack(spacing: 10) {
            GameGlyph(systemName: glyph, tint: tint)
            Text(title)
                .font(.system(.subheadline, design: .rounded, weight: .bold))
            Spacer(minLength: 0)
        }
        .padding(10)
        .modifier(GamePanel(tint: tint))
        .accessibilityElement(children: .combine)
    }

    private var cloudCard: some View {
        VStack(alignment: .leading, spacing: 10) {
            Toggle(isOn: Binding(get: { players.syncEnabled }, set: { players.setSyncEnabled($0) })) {
                Label(english ? "Sync with iCloud" : "Sincronizar con iCloud", systemImage: "icloud")
                    .font(.system(.body, design: .rounded, weight: .bold))
            }
            .tint(GameTheme.violet)
            .frame(minHeight: 44)
            Text(english
                 ? "Share nicknames, avatars and progress with other devices on your Apple Account."
                 : "Comparte apodos, avatares y progreso con otros dispositivos de tu cuenta de Apple.")
                .font(.subheadline)
                .foregroundStyle(GameTheme.soft)
            if let cloudNotice {
                Label(cloudNotice, systemImage: "exclamationmark.icloud")
                    .foregroundStyle(players.cloudStatus == .pending ? GameTheme.soft : GameTheme.coral)
            }
        }
        .padding(16)
        .modifier(GamePanel())
    }

    private var cloudNotice: String? {
        switch players.cloudStatus {
        case .off, .active:
            nil
        case .unavailable:
            english ? "iCloud is unavailable right now. You can keep exploring on this device."
                    : "iCloud no está disponible ahora. Puedes seguir explorando en este dispositivo."
        case .pending:
            english ? "Waiting for iCloud. You can keep exploring on this device."
                    : "Esperando a iCloud. Puedes seguir explorando en este dispositivo."
        case .quotaReached:
            english ? "The app's iCloud storage is full. You can keep exploring on this device."
                    : "Se llenó el espacio de la app en iCloud. Puedes seguir explorando en este dispositivo."
        case .accountChanged:
            english ? "Your iCloud account changed. Turn on sync again to share progress."
                    : "Tu cuenta de iCloud cambió. Vuelve a activar la sincronización para compartir el progreso."
        }
    }
}

private struct ProfileDraft {
    var profileID: UUID?
    var name = ""
    var avatar = "🧑‍🚀"
}

private struct ProfileEditor: View {
    let english: Bool
    @State var draft: ProfileDraft
    @FocusState private var editingNickname: Bool
    let dismiss: () -> Void
    let onSave: (ProfileDraft) -> Void

    private let avatars: [(emoji: String, en: String, es: String)] = [
        ("🧑‍🚀", "Astronaut", "Astronauta"), ("🚀", "Rocket", "Cohete"),
        ("🪐", "Saturn", "Saturno"), ("🌙", "Moon", "Luna"),
        ("☄️", "Comet", "Cometa"), ("🛸", "Flying saucer", "Platillo volador"),
        ("🤖", "Robot", "Robot"), ("⭐", "Star", "Estrella"),
        ("🔭", "Telescope", "Telescopio"), ("🌍", "Earth", "Tierra"),
    ]

    var body: some View {
        VStack(spacing: 0) {
            header
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    VStack(alignment: .leading, spacing: 8) {
                        GameHeading(title: english ? "Nickname" : "Apodo")
                        TextField(english ? "Your nickname" : "Tu apodo", text: $draft.name)
                            .focused($editingNickname)
                            .autocorrectionDisabled()
                            .textContentType(.nickname)
                            .textInputAutocapitalization(.words)
                            .submitLabel(.done)
                            .onSubmit(save)
                            .onChange(of: draft.name) { _, value in
                                if value.count > 24 { draft.name = String(value.prefix(24)) }
                            }
                            .padding(13)
                            .modifier(GamePanel())
                    }
                    GameHeading(title: english ? "Choose an avatar" : "Elige un avatar")
                    LazyVGrid(columns: GameTheme.columns(58), spacing: 10) {
                        ForEach(avatars, id: \.emoji) { avatar in
                            let selected = avatar.emoji == draft.avatar
                            Button {
                                draft.avatar = avatar.emoji
                                AppFeedback.tap()
                            } label: {
                                Text(avatar.emoji)
                                    .font(.title)
                                    .frame(maxWidth: .infinity, minHeight: 58)
                                    .background(selected ? GameTheme.violet.opacity(0.38) : GameTheme.card,
                                                in: RoundedRectangle(cornerRadius: 16))
                                    .overlay {
                                        RoundedRectangle(cornerRadius: 16)
                                            .strokeBorder(GameTheme.violet.opacity(selected ? 0.9 : 0.2), lineWidth: 2)
                                    }
                            }
                            .buttonStyle(GamePressStyle())
                            .accessibilityLabel(english ? avatar.en : avatar.es)
                            .accessibilityAddTraits(selected ? .isSelected : [])
                        }
                    }
                }
                .frame(maxWidth: 520)
                .padding(18)
                .frame(maxWidth: .infinity)
            }
            .scrollDismissesKeyboard(.interactively)
        }
        .foregroundStyle(.white)
        .background { GameBackdrop() }
        .preferredColorScheme(.dark)
    }

    private var header: some View {
        let title = Text(editorTitle)
            .font(.system(.title2, design: .rounded, weight: .heavy))
            .accessibilityAddTraits(.isHeader)
        let actions = HStack(spacing: 10) {
            Button(english ? "Cancel" : "Cancelar", action: dismiss)
                .buttonStyle(GameActionStyle())
            Button(english ? "Save" : "Guardar", action: save)
                .buttonStyle(GameActionStyle(tint: GameTheme.cyan, prominent: true))
                .disabled(!canSave)
                .opacity(canSave ? 1 : 0.55)
        }
        .lineLimit(1)
        .minimumScaleFactor(0.5)
        return ViewThatFits(in: .horizontal) {
            HStack(spacing: 10) {
                title
                Spacer(minLength: 4)
                actions
            }
            VStack(alignment: .leading, spacing: 10) {
                title
                actions.frame(maxWidth: .infinity, alignment: .trailing)
            }
        }
        .padding(.horizontal, 18)
        .padding(.vertical, 10)
        .background(GameTheme.night.opacity(0.96))
    }

    private var editorTitle: String {
        if draft.profileID == nil { return english ? "New explorer" : "Nuevo explorador" }
        return english ? "Edit explorer" : "Editar explorador"
    }

    private var canSave: Bool {
        !draft.name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }

    private func save() {
        guard canSave else { return }
        editingNickname = false
        onSave(draft)
        dismiss()
    }
}
