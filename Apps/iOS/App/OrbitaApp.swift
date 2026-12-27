import SwiftUI

@main
struct OrbitaApp: App {
    @Environment(\.scenePhase) private var scenePhase
    #if DEBUG
        @State private var players = PlayerStore(
            inMemory: ProcessInfo.processInfo.arguments.contains("-OrbitaUITest"))
        init() {
            if ProcessInfo.processInfo.arguments.contains("-OrbitaUITest") {
                UserDefaults.standard.set(false, forKey: "english")
            }
        }
    #else
        @State private var players = PlayerStore()
    #endif
    @AppStorage("english") private var english = false

    var body: some Scene {
        WindowGroup {
            Explorer()
                .environment(players)
                .environment(\.locale, Locale(identifier: english ? "en_GB" : "es_ES"))
                .preferredColorScheme(.dark)
                .fontDesign(.rounded)
                .disabled(players.isLoading)
                .accessibilityHidden(players.isLoading)
                .overlay {
                    if players.isLoading {
                        ZStack {
                            OrbitStyle.night.ignoresSafeArea()
                            ProgressView(english ? "Loading explorers…" : "Cargando exploradores…")
                                .foregroundStyle(.white)
                                .tint(.white)
                        }
                    }
                }
                .task { await players.load() }
                .onChange(of: scenePhase) { _, phase in
                    if phase == .background { players.protectPendingSaves() }
                }
        }
    }
}

private enum Panel: String, Identifiable {
    case objects, events, history, missions, profiles, settings, date
    var id: String { rawValue }
}

private enum Instrument: String, Identifiable {
    case sky, tabletop
    var id: String { rawValue }
}

struct Explorer: View {
    @Environment(PlayerStore.self) private var players
    @AppStorage("english") private var english = false
    @AppStorage("labels") private var labels = true
    @AppStorage("paths") private var paths = true
    @AppStorage("belt") private var belt = true
    @AppStorage("proportional") private var proportional = false
    @State private var clock = SimulationClock()
    @State private var focused: String?
    @State private var selectedEvent: Double?
    @State private var panel: Panel?
    @State private var tool: Instrument?
    @State private var model = false
    @State private var expanded = true
    @State private var zoom: Double = 1
    @State private var resetID = 0
    @State private var overhead = false
    @Environment(\.scenePhase) private var phase

    private var data: Education { Catalog.shared.content(english) }
    private var event: SpaceEvent? {
        guard let selectedEvent else { return nil }
        return (data.events + data.milestones).first { $0.time == selectedEvent }
    }
    private var showingISS: Bool { focused == "ISS" || (selectedEvent != nil && event?.kind == nil) }
    private var details: Bool { focused != nil || selectedEvent != nil }

    var body: some View {
        GeometryReader { geo in
            let wide = geo.size.width >= 760
            let sideCard = wide || (geo.size.width >= 610 && geo.size.height < 500)
            let padding: CGFloat = wide ? 20 : 10
            let clockHeight: CGFloat = wide || geo.size.height < 500 ? 54 : 98
            let barHeight: CGFloat = wide ? 64 : 105
            let cardWidth = min(350, geo.size.width * 0.42)
            let available = max(80, geo.size.height - barHeight - clockHeight - 4 * padding)
            let cardHeight = !expanded ? 74 : sideCard ? available : min(available * 0.58, 340)
            let insets = EdgeInsets(
                top: barHeight + padding, leading: 0,
                bottom: clockHeight + padding + (details && !sideCard ? cardHeight : 0),
                trailing: details && sideCard ? cardWidth + padding : 0)
            ZStack {
                OrbitStyle.night.ignoresSafeArea()
                // Give the tabletop preview or camera exclusive use of RealityKit.
                if tool == nil { scene(insets) }
                VStack(spacing: padding) {
                    header(wide)
                    ZStack(alignment: sideCard ? .topTrailing : .bottom) {
                        Color.clear.allowsHitTesting(false)
                        if !showingISS {
                            zoomButtons(compact: available < 250 || (!sideCard && details))
                                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                        }
                        if details {
                            DetailCard(
                                english: english, bodyID: focused, event: event,
                                model: $model, expanded: $expanded, choose: select, replay: travel,
                                events: { panel = showingISS ? .history : .events },
                                missions: {
                                    players.openISSQuiz()
                                    panel = .missions
                                },
                                liveISS: {
                                    clock.reset()
                                    select("ISS")
                                }, close: home
                            )
                            .frame(width: sideCard ? cardWidth : nil)
                            .frame(maxHeight: cardHeight, alignment: sideCard ? .top : .bottom)
                        }
                    }
                    TimeControls(
                        clock: clock, english: english, fine: showingISS, compact: clockHeight > 60,
                        pickDate: { panel = .date }, reset: now)
                }.padding(padding)
            }
        }
        .background(OrbitStyle.night.ignoresSafeArea())
        .foregroundStyle(.white)
        .sheet(item: $panel) { item in sheet(item) }
        .fullScreenCover(item: $tool) { instrument in
            switch instrument {
            case .sky: SkyView(english: english)
            case .tabletop: TabletopView(english: english)
            }
        }
        .onOpenURL { url in
            if url.scheme == "orbita", url.host == "iss" {
                tool = nil
                clock.reset()
                select("ISS")
            }
        }
        .onKeyPress(.escape) {
            home()
            return .handled
        }
        .onKeyPress("0") {
            reset()
            return .handled
        }
        .onKeyPress("+") {
            magnify(1.3)
            return .handled
        }
        .onKeyPress("-") {
            magnify(1 / 1.3)
            return .handled
        }
    }

    private func scene(_ insets: EdgeInsets) -> some View {
        let selection = event
        let station = showingISS
        let paused = phase != .active || tool != nil || panel != nil
        return TimelineView(.animation(minimumInterval: 1.0 / 30.0, paused: paused)) { context in
            let date = clock.instant(at: context.date)
            if station {
                StationView(
                    date: date, english: english, model: model, cameraInsets: insets, paths: paths,
                    onShowModel: { model = true })
            } else {
                SolarScene(
                    date: date, focus: focused, eventKind: selection?.kind, english: english,
                    labels: labels, paths: paths, proportional: proportional, zoom: zoom, resetID: resetID,
                    overhead: overhead, showBelt: belt, cameraInsets: insets, eventDate: selection?.date,
                    onExitFocus: home, onSelect: select)
            }
        }
    }

    @ViewBuilder private func sheet(_ item: Panel) -> some View {
        switch item {
        case .objects: ObjectBrowser(english: english, select: select)
        case .events, .history: EventBrowser(english: english, stationOnly: item == .history, choose: travel)
        case .date:
            DatePickerSheet(date: clock.instant(), english: english) { date in
                panel = nil
                clock.jump(date)
            }
        case .missions: MissionHub(english: english, onExplore: { panel = nil })
        case .profiles: ProfilePicker(english: english)
        case .settings: OptionsView()
        }
    }

    private func header(_ wide: Bool) -> some View {
        VStack(spacing: 6) {
            HStack(spacing: 6) {
                Button(action: home) {
                    HStack(spacing: 6) {
                        Image(systemName: "globe.americas.fill").foregroundStyle(OrbitStyle.aqua)
                        Text("Órbita").fontWeight(.black)
                    }.font(wide ? .title : .title2).minimumScaleFactor(0.7)
                }.buttonStyle(.plain).accessibilityIdentifier("home")
                Spacer(minLength: 0)
                if wide {
                    menu(true)
                    Spacer(minLength: 0)
                }
                HStack(spacing: 0) {
                    Button {
                        panel = .profiles
                    } label: {
                        HStack(spacing: 4) {
                            Text(players.avatar).font(.title2)
                            if !wide, let name = players.activeProfile?.name, !name.isEmpty {
                                Text(name).font(.caption.bold()).minimumScaleFactor(0.8).frame(maxWidth: 88)
                            }
                        }.frame(minWidth: 44, minHeight: 44)
                    }.accessibilityIdentifier("profiles")
                        .accessibilityLabel(english ? "Explorer profiles" : "Perfiles de explorador")
                        .accessibilityValue(players.activeName)
                    Button(english ? "ES" : "EN") { english.toggle() }
                        .font(.headline).frame(minWidth: 44, minHeight: 44).accessibilityIdentifier("language")
                        .accessibilityLabel(english ? "Switch to Spanish" : "Cambiar a inglés")
                    RoundKey(
                        symbol: "slider.horizontal.3", label: english ? "View settings" : "Ajustes de vista"
                    ) { panel = .settings }
                    .accessibilityIdentifier("settings")
                }.buttonStyle(.plain).padding(.horizontal, 4).orbitPanel()
            }
            if !wide { menu(false) }
        }.lineLimit(1)
    }

    private func menu(_ wide: Bool) -> some View {
        HStack(spacing: 0) {
            nav("square.grid.2x2.fill", english ? "Objects" : "Astros", "objects", wide) { panel = .objects }
            nav("calendar", english ? "Events" : "Eventos", "events", wide) { panel = .events }
            nav("star.fill", english ? "Missions" : "Misiones", "missions", wide) { panel = .missions }
            nav("antenna.radiowaves.left.and.right", "ISS", "iss", wide) { select("ISS") }
            nav("moon.stars.fill", english ? "Sky" : "Cielo", "sky", wide) { tool = .sky }
            nav("arkit", english ? "AR" : "RA", "ar", wide) { tool = .tabletop }
        }.padding(4).orbitPanel(radius: 24)
    }

    private func nav(
        _ symbol: String, _ title: String, _ id: String, _ wide: Bool, _ action: @escaping () -> Void
    ) -> some View {
        Button(action: action) {
            VStack(spacing: 4) {
                Image(systemName: symbol).font(.headline).foregroundStyle(
                    id == "missions" ? OrbitStyle.gold : OrbitStyle.purple)
                Text(title).font(.caption2.bold()).minimumScaleFactor(0.75)
            }.frame(maxWidth: wide ? 73 : .infinity, minHeight: 44)
                .background(
                    id == "iss" && showingISS ? OrbitStyle.violet.opacity(0.6) : Color.clear,
                    in: .rect(cornerRadius: 18)
                )
                .contentShape(Rectangle())
        }.buttonStyle(.plain).accessibilityIdentifier(id)
    }

    private func zoomButtons(compact: Bool) -> some View {
        let layout = compact ? AnyLayout(HStackLayout(spacing: 0)) : AnyLayout(VStackLayout(spacing: 0))
        return layout {
            RoundKey(symbol: "plus", label: english ? "Zoom in" : "Acercar") { magnify(1.3) }
            RoundKey(symbol: "minus", label: english ? "Zoom out" : "Alejar") { magnify(1 / 1.3) }
            RoundKey(symbol: "scope", label: english ? "Reset view" : "Recentrar", action: reset)
            RoundKey(
                symbol: "rotate.3d", label: english ? "Change angle" : "Cambiar ángulo",
                tint: overhead ? OrbitStyle.gold : .white
            ) { overhead.toggle() }
        }.orbitPanel()
    }

    private func magnify(_ ratio: Double) { zoom = min(max(zoom * ratio, 0.01), 1000) }
    private func reset() {
        resetID += 1
        zoom = 1
        overhead = false
    }
    private func home() {
        focused = nil
        selectedEvent = nil
        model = false
        reset()
    }
    private func now() {
        if selectedEvent != nil {
            if showingISS { select("ISS") } else { home() }
        }
        clock.reset()
    }
    private func select(_ id: String) {
        panel = nil
        selectedEvent = nil
        focused = id
        expanded = true
        model = false
        if id == "Belt" { belt = true }
        reset()
        players.discover(id)
        AppFeedback.tap()
    }
    private func travel(_ selected: SpaceEvent) {
        panel = nil
        focused = nil
        selectedEvent = selected.id
        expanded = true
        model = selected.kind == nil
        clock.jump(selected.date)
        reset()
        if let kind = selected.kind { players.visitEvent(kind) }
        AppFeedback.tap()
    }
}
