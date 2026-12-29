import SwiftUI

@main
struct WhymuApp: App {
    @Environment(\.scenePhase) private var scenePhase
    @State private var players: PlayerStore
    @AppStorage("english") private var english = false
    private let defaults: UserDefaults

    init() {
        var defaults = UserDefaults.standard
        var inMemory = false
        var storeURL: URL?
        #if DEBUG
            let process = ProcessInfo.processInfo
            if process.arguments.contains("-WhymuUITest") {
                let fixture = process.environment["WHYMU_UI_TEST_STORE"].flatMap(UUID.init(uuidString:))
                let testSuite = "Whymu.UITests" + (fixture.map { "." + $0.uuidString } ?? "")
                if let isolated = UserDefaults(suiteName: testSuite) {
                    if let fixture {
                        storeURL = FileManager.default.temporaryDirectory
                            .appendingPathComponent("WhymuUITests-" + fixture.uuidString + ".store")
                    } else {
                        isolated.removePersistentDomain(forName: testSuite)
                        inMemory = true
                    }
                    defaults = isolated
                }
            }
        #endif
        self.defaults = defaults
        AppFeedback.configure(defaults: defaults)
        _english = AppStorage(wrappedValue: false, "english", store: defaults)
        _players = State(initialValue: PlayerStore(inMemory: inMemory, storeURL: storeURL, defaults: defaults))
    }

    var body: some Scene {
        WindowGroup {
            MuseumHost()
                .defaultAppStorage(defaults)
                .environment(players)
                .environment(\.locale, Locale(identifier: english ? "en_GB" : "es_ES"))
                .fontDesign(.rounded)
                .task { await players.load() }
                .onChange(of: scenePhase) { _, phase in
                    if phase == .background { players.protectPendingSaves() }
                }
        }
    }
}

private enum Panel: Equatable, Identifiable {
    case objects, events, history, missions(MissionHub.Entry), profiles, settings, date

    var id: String {
        switch self {
        case .objects: "objects"
        case .events: "events"
        case .history: "history"
        case .missions: "missions"
        case .profiles: "profiles"
        case .settings: "settings"
        case .date: "date"
        }
    }
}

private enum Instrument: String, Identifiable {
    case sky, tabletop
    var id: String { rawValue }
}

private enum ExplorerPresentation {
    case panel, instrument, groundTrack
}

struct Explorer: View {
    let entry: OrbitaEntry?
    let entryHandled: (UUID) -> Void
    let exit: () -> Void

    @Environment(PlayerStore.self) private var players
    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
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
    @State private var showGroundTrack = false
    @State private var pendingEntry: OrbitaEntry?
    @State private var presented: ExplorerPresentation?
    @State private var model = false
    @State private var expanded = true
    @State private var zoom: Double = 1
    @State private var resetID = 0
    @State private var overhead = false
    @State private var measuredHeaderHeight: CGFloat?
    @State private var measuredClockHeight: CGFloat?
    @FocusState private var returnHasKeyboardFocus: Bool
    @AccessibilityFocusState private var returnFocused: Bool
    @Environment(\.scenePhase) private var phase

    init(entry: OrbitaEntry?, entryHandled: @escaping (UUID) -> Void, exit: @escaping () -> Void) {
        self.entry = entry
        self.entryHandled = entryHandled
        self.exit = exit
        // Mount the requested scene on the first frame. receive(_:) still handles
        // discoveries, the clock and subsequent requests while the room is open.
        switch entry?.action {
        case .liveISS: _focused = State(initialValue: "ISS")
        case .object(let id): _focused = State(initialValue: id)
        default: break
        }
    }

    private var data: Education { Catalog.shared.content(english) }
    private var event: SpaceEvent? {
        guard let selectedEvent else { return nil }
        return (data.events + data.milestones).first { $0.time == selectedEvent }
    }
    private var showingISS: Bool { focused == "ISS" || (selectedEvent != nil && event?.kind == nil) }
    private var details: Bool { focused != nil || selectedEvent != nil }

    var body: some View {
        GeometryReader { geo in
            let wide = geo.size.width >= 760 && !typeSize.isAccessibilitySize
            let sideCard = wide || (geo.size.width >= 610 && geo.size.height < 500)
            let padding: CGFloat = wide ? 20 : 10
            let compactClock = !wide && geo.size.height >= 500
            let clockHeight = measuredClockHeight ?? (compactClock ? 98 : 54)
            let barHeight = measuredHeaderHeight ?? (wide ? 64 : 105)
            let cardWidth = min(350, geo.size.width * 0.42)
            let available = max(80, geo.size.height - barHeight - clockHeight - 4 * padding)
            let cardHeight = !expanded ? (typeSize.isAccessibilitySize ? 115 : 74) :
                sideCard ? available : min(available * (typeSize.isAccessibilitySize ? 0.8 : 0.58), 380)
            let insets = EdgeInsets(
                top: barHeight + padding, leading: 0,
                bottom: clockHeight + padding + (details && !sideCard ? cardHeight : 0),
                trailing: details && sideCard ? cardWidth + padding : 0)
            ZStack {
                OrbitStyle.night.ignoresSafeArea()
                // Give the tabletop preview or camera exclusive use of RealityKit.
                if tool == nil && presented != .instrument { scene(insets) }
                VStack(spacing: padding) {
                    header(wide)
                        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { measuredHeaderHeight = $0 }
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
                                missions: { panel = .missions(.adventure(.ISS)) },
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
                        clock: clock, english: english, fine: showingISS, compact: compactClock,
                        pickDate: { panel = .date }, reset: now)
                    .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { measuredClockHeight = $0 }
                }.padding(padding)
            }
        }
        .background(OrbitStyle.night.ignoresSafeArea())
        .foregroundStyle(.white)
        .sheet(item: $panel, onDismiss: { resumeAfterPresentation(.panel) }) { item in
            sheet(item).onAppear { presented = .panel }
        }
        .fullScreenCover(item: $tool, onDismiss: { resumeAfterPresentation(.instrument) }) { instrument in
            Group {
                switch instrument {
                case .sky: SkyView(english: english)
                case .tabletop: TabletopView(english: english)
                }
            }
            .onAppear { presented = .instrument }
        }
        .onChange(of: entry, initial: true) {
            if let entry { receive(entry) }
        }
        .task {
            guard entry == nil else { return }
            await Task.yield()
            returnHasKeyboardFocus = true
            returnFocused = true
        }
        .onKeyPress(.escape) {
            back()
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
                    showMap: $showGroundTrack,
                    onMapPresented: { presented = .groundTrack },
                    onMapDismissed: { resumeAfterPresentation(.groundTrack) },
                    onShowModel: { model = true })
            } else {
                SolarScene(
                    date: date, focus: focused, eventKind: selection?.kind, english: english,
                    labels: labels, paths: paths, proportional: proportional, zoom: zoom, resetID: resetID,
                    overhead: overhead, showBelt: belt, reduceMotion: reduceMotion,
                    cameraInsets: insets, eventDate: selection?.date,
                    onExitFocus: home, onBack: back, onSelect: select)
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
        case .missions(let entry): MissionHub(english: english, entry: entry, onExplore: { panel = nil })
        case .profiles: ProfilePicker(english: english)
        case .settings: OptionsView()
        }
    }

    private func header(_ wide: Bool) -> some View {
        VStack(spacing: 6) {
            if typeSize.isAccessibilitySize {
                HStack(spacing: 6) {
                    museumReturn
                    roomTitle(wide: false)
                    Spacer(minLength: 0)
                }
                HStack(spacing: 6) {
                    accessibleMenu
                    headerTools(showName: false)
                }
            } else {
                HStack(spacing: 6) {
                    museumReturn
                    roomTitle(wide: wide)
                    Spacer(minLength: 0)
                    if wide {
                        menu(true)
                        Spacer(minLength: 0)
                    }
                    ViewThatFits(in: .horizontal) {
                        headerTools(showName: true)
                        headerTools(showName: false)
                    }
                }
                if !wide { menu(false) }
            }
        }.lineLimit(1)
    }

    private var museumReturn: some View {
        Button(action: exit) {
            Label(english ? "Museum" : "Museo", systemImage: "chevron.left")
                .font(.subheadline.bold())
                .padding(.horizontal, 10)
                .frame(minWidth: 44, minHeight: 44)
                .contentShape(Rectangle())
                .orbitPanel(radius: 18)
        }
        .buttonStyle(.plain)
        .accessibilityIdentifier("museum.return")
        .accessibilityLabel(english ? "Return to the museum" : "Volver al museo")
        .focusable(interactions: .activate)
        .focused($returnHasKeyboardFocus)
        .accessibilityFocused($returnFocused)
        .keyboardShortcut("[", modifiers: .command)
    }

    private func roomTitle(wide: Bool) -> some View {
        Button(action: home) {
            HStack(spacing: 6) {
                if wide { Image(systemName: "globe.americas.fill").foregroundStyle(OrbitStyle.aqua) }
                Text("Órbita").fontWeight(.black)
            }
            .font(wide ? .title : .title2)
            .minimumScaleFactor(0.7)
            .frame(minWidth: 44, minHeight: 44)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityIdentifier("home")
    }

    private func headerTools(showName: Bool) -> some View {
        HStack(spacing: 0) {
            Button {
                panel = .profiles
            } label: {
                HStack(spacing: 4) {
                    Text(players.avatar).font(.title2)
                    if showName, let name = players.activeProfile?.name, !name.isEmpty {
                        Text(name).font(.caption.bold()).lineLimit(1).frame(maxWidth: 74)
                    }
                }
                .frame(minWidth: 44, minHeight: 44)
                .contentShape(Rectangle())
            }
            .accessibilityIdentifier("profiles")
            .accessibilityLabel(english ? "Explorer profiles" : "Perfiles de explorador")
            .accessibilityValue(players.activeName)
            Button(english ? "ES" : "EN") { english.toggle() }
                .font(.headline).frame(minWidth: 44, minHeight: 44)
                .accessibilityIdentifier("language")
                .accessibilityLabel(english ? "Switch to Spanish" : "Cambiar a inglés")
            RoundKey(symbol: "slider.horizontal.3", label: english ? "View settings" : "Ajustes de vista") {
                panel = .settings
            }
            .accessibilityIdentifier("settings")
        }
        .buttonStyle(.plain)
        .padding(.horizontal, 4)
        .orbitPanel()
    }

    private func menu(_ wide: Bool) -> some View {
        HStack(spacing: 0) {
            nav("square.grid.2x2.fill", english ? "Objects" : "Astros", "objects", wide) { panel = .objects }
            nav("calendar", english ? "Events" : "Eventos", "events", wide) { panel = .events }
            nav("star.fill", english ? "Missions" : "Misiones", "missions", wide) { panel = .missions(.overview) }
            nav("antenna.radiowaves.left.and.right", "ISS", "iss", wide) { select("ISS") }
            nav("moon.stars.fill", english ? "Sky" : "Cielo", "sky", wide) { tool = .sky }
            nav("arkit", english ? "AR" : "RA", "ar", wide) { tool = .tabletop }
        }.padding(4).orbitPanel(radius: 24)
    }

    private var accessibleMenu: some View {
        Menu {
            Button(english ? "Objects" : "Astros") { panel = .objects }.accessibilityIdentifier("objects")
            Button(english ? "Events" : "Eventos") { panel = .events }.accessibilityIdentifier("events")
            Button(english ? "Missions" : "Misiones") { panel = .missions(.overview) }.accessibilityIdentifier("missions")
            Button("ISS") { select("ISS") }.accessibilityIdentifier("iss")
            Button(english ? "Sky" : "Cielo") { tool = .sky }.accessibilityIdentifier("sky")
            Button(english ? "Tabletop" : "Vista de mesa") { tool = .tabletop }.accessibilityIdentifier("ar")
        } label: {
            Label(english ? "Tools" : "Controles", systemImage: "square.grid.2x2")
                .font(.headline)
                .minimumScaleFactor(0.8)
                .frame(maxWidth: .infinity, minHeight: 44)
                .orbitPanel()
        }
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
    private func back() {
        if details { home() } else { exit() }
    }
    private func receive(_ request: OrbitaEntry) {
        pendingEntry = request
        panel = nil
        tool = nil
        showGroundTrack = false
        openPendingEntry()
    }
    private func resumeAfterPresentation(_ presentation: ExplorerPresentation) {
        if presented == presentation { presented = nil }
        openPendingEntry()
    }
    private func openPendingEntry() {
        guard presented == nil, let request = pendingEntry else { return }
        pendingEntry = nil
        switch request.action {
        case .liveISS:
            clock.reset()
            select("ISS")
        case .object(let id):
            select(id)
        case .adventure(let adventure):
            panel = .missions(.adventure(adventure))
        case .quests:
            panel = .missions(.quests)
        case .quest(let quest):
            panel = .missions(.quest(quest))
        }
        entryHandled(request.id)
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
