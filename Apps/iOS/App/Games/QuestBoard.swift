import SwiftUI

struct QuestBoard: View {
    let quest: FieldQuest
    let english: Bool
    let onExplore: () -> Void

    @Environment(PlayerStore.self) private var players
    @State private var ordered: [String] = []
    @State private var lastMistake: String?
    @State private var textureMisses: Set<String> = []
    @State private var showSizes = false
    @State private var replaying = false

    private let sizeOrder = ["Mercury", "Mars", "Earth"]
    private let sizeChoices = ["Mars", "Earth", "Mercury"]
    private let textureChoices = ["Mercury", "Jupiter", "Mars"]

    private var catalog: Education { Catalog.shared.content(english) }
    private var profile: ExplorerProfile? { players.activeProfile }
    private var earned: Bool { profile?.stars.contains(quest.id) ?? false }

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            HStack(alignment: .top, spacing: 12) {
                GameGlyph(systemName: quest.glyph, tint: quest.tint)
                VStack(alignment: .leading, spacing: 6) {
                    GameHeading(title: quest.title(english), tint: quest.tint)
                    Text(quest.instruction(english))
                        .foregroundStyle(GameTheme.soft)
                }
                Spacer(minLength: 0)
            }
            .padding(16)
            .frame(maxWidth: .infinity, alignment: .leading)
            .modifier(GamePanel(tint: quest.tint))
            switch quest {
            case .sizes:
                sizePuzzle
            case .texture:
                texturePuzzle
            default:
                explorationChecklist
            }
        }
    }

    private func name(_ id: String) -> String { catalog.info[id]?.name ?? id }

    private var explorationChecklist: some View {
        let discoveries = profile?.discoveries ?? []
        let events = profile?.events ?? []
        let done = quest.bodyIDs.allSatisfy(discoveries.contains) && quest.eventIDs.allSatisfy(events.contains)
        return VStack(alignment: .leading, spacing: 10) {
            ForEach(quest.bodyIDs, id: \.self) { id in
                taskRow(name(id), done: discoveries.contains(id)) { GamePlanet(id: id, size: 38) }
            }
            ForEach(quest.eventIDs, id: \.self) { id in
                taskRow(eventName(id), done: events.contains(id)) {
                    GameGlyph(systemName: id == "solar" ? "sun.max.fill" : "moon.fill", tint: quest.tint)
                }
            }
            if earned {
                reward
            } else if done {
                Button(action: award) {
                    Label(english ? "Collect star" : "Recoger estrella", systemImage: "star.fill")
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(GameActionStyle(tint: GameTheme.gold, prominent: true))
            } else {
                Button(action: onExplore) {
                    Label(english ? "Explore the map" : "Explorar el mapa", systemImage: "globe.americas")
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(GameActionStyle(tint: quest.tint, prominent: true))
            }
        }
    }

    private var sizePuzzle: some View {
        VStack(alignment: .leading, spacing: 10) {
            if earned && !replaying {
                reward
                Text(sizeOrder.map(name).joined(separator: " → "))
                    .font(.system(.headline, design: .rounded))
                replay
            } else {
                ForEach(sizeChoices, id: \.self) { id in
                    let step = ordered.firstIndex(of: id)
                    Button {
                        selectSize(id)
                    } label: {
                        HStack(spacing: 12) {
                            GamePlanet(id: id, size: 38)
                            VStack(alignment: .leading, spacing: 3) {
                                Text(name(id))
                                    .font(.system(.headline, design: .rounded))
                                    .foregroundStyle(.white)
                                if showSizes, let fact = catalog.info[id] {
                                    Text(fact.diameter)
                                        .font(.subheadline)
                                        .foregroundStyle(GameTheme.soft)
                                }
                            }
                            Spacer(minLength: 0)
                            if let step {
                                Text("\(step + 1)")
                                    .font(.system(.headline, design: .rounded, weight: .heavy))
                                    .foregroundStyle(GameTheme.green)
                            } else if lastMistake == id {
                                Image(systemName: "arrow.counterclockwise.circle")
                                    .foregroundStyle(GameTheme.coral)
                                    .accessibilityHidden(true)
                            }
                        }
                        .padding(10)
                        .frame(minHeight: 54)
                        .contentShape(Rectangle())
                        .modifier(GamePanel(tint: step == nil ? GameTheme.violet : GameTheme.green))
                    }
                    .buttonStyle(GamePressStyle())
                    .disabled(step != nil)
                    .accessibilityValue(step.map { english ? "Position \($0 + 1)" : "Posición \($0 + 1)" } ?? "")
                }
                if lastMistake != nil {
                    Text(english ? "Try a smaller planet first." : "Prueba primero con uno más pequeño.")
                        .foregroundStyle(GameTheme.coral)
                }
                Button {
                    showSizes.toggle()
                } label: {
                    Label(showSizes ? (english ? "Hide diameters" : "Ocultar diámetros") : (english ? "Show diameters" : "Ver diámetros"),
                          systemImage: "ruler")
                }
                .buttonStyle(GameActionStyle())
            }
        }
    }

    private var texturePuzzle: some View {
        VStack(alignment: .leading, spacing: 10) {
            if earned && !replaying {
                reward
                if let fact = catalog.info["Jupiter"] {
                    Text(fact.intro)
                        .foregroundStyle(GameTheme.soft)
                }
                replay
            } else {
                GamePlanet(id: "Jupiter", size: 144,
                           label: english ? "Cream and brown bands across a planet." : "Bandas de color crema y marrón en un planeta.")
                    .frame(maxWidth: .infinity)
                    .padding(14)
                    .modifier(GamePanel(tint: GameTheme.coral))
                ForEach(textureChoices, id: \.self) { id in
                    Button {
                        if id == "Jupiter" {
                            award()
                        } else {
                            textureMisses.insert(id)
                            AppFeedback.tap()
                            AccessibilityNotification.Announcement(textureHint).post()
                        }
                    } label: {
                        HStack {
                            Text(name(id))
                                .font(.system(.headline, design: .rounded))
                            Spacer()
                            if textureMisses.contains(id) {
                                Image(systemName: "xmark.circle")
                                    .foregroundStyle(GameTheme.coral)
                                    .accessibilityHidden(true)
                            }
                        }
                        .padding(14)
                        .frame(minHeight: 50)
                        .contentShape(Rectangle())
                        .modifier(GamePanel())
                    }
                    .buttonStyle(GamePressStyle())
                    .disabled(textureMisses.contains(id))
                }
                if !textureMisses.isEmpty {
                    Label(textureHint, systemImage: "lightbulb.fill")
                        .foregroundStyle(GameTheme.gold)
                }
            }
        }
    }

    private var textureHint: String {
        english ? "Look for bands of clouds." : "Busca bandas de nubes."
    }

    private var reward: some View {
        Label(english ? "Star earned!" : "¡Estrella ganada!", systemImage: "star.fill")
            .font(.system(.headline, design: .rounded, weight: .heavy))
            .foregroundStyle(GameTheme.gold)
            .padding(14)
            .frame(maxWidth: .infinity, alignment: .leading)
            .modifier(GamePanel(tint: GameTheme.gold))
    }

    private var replay: some View {
        Button {
            ordered = []
            lastMistake = nil
            textureMisses = []
            showSizes = false
            replaying = true
            AppFeedback.tap()
        } label: {
            Label(english ? "Play again" : "Volver a jugar", systemImage: "arrow.counterclockwise")
        }
        .buttonStyle(GameActionStyle(tint: quest.tint))
    }

    private func selectSize(_ id: String) {
        guard sizeOrder.dropFirst(ordered.count).first == id else {
            lastMistake = id
            AppFeedback.tap()
            AccessibilityNotification.Announcement(english ? "Try a smaller planet first." : "Prueba primero con uno más pequeño.").post()
            return
        }
        ordered.append(id)
        lastMistake = nil
        if ordered == sizeOrder { award() }
        else { AppFeedback.tap() }
    }

    private func award() {
        players.earnQuest(quest.id, allQuests: FieldQuest.starIDs)
        replaying = false
        AppFeedback.success()
        AccessibilityNotification.Announcement(english ? "Star earned!" : "¡Estrella ganada!").post()
    }

    private func eventName(_ id: String) -> String {
        if id == "solar" { return english ? "Solar eclipse" : "Eclipse solar" }
        return english ? "Lunar eclipse" : "Eclipse lunar"
    }

    private func taskRow<Icon: View>(_ title: String, done: Bool, @ViewBuilder icon: () -> Icon) -> some View {
        HStack(spacing: 12) {
            icon()
            Text(title)
                .font(.system(.headline, design: .rounded))
            Spacer(minLength: 4)
            Image(systemName: done ? "checkmark.circle.fill" : "circle")
                .foregroundStyle(done ? GameTheme.green : GameTheme.soft)
                .accessibilityHidden(true)
        }
        .padding(10)
        .frame(minHeight: 54)
        .modifier(GamePanel(tint: done ? GameTheme.green : GameTheme.violet))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(title)
        .accessibilityValue(done ? (english ? "Complete" : "Completada") : (english ? "To do" : "Pendiente"))
    }
}
