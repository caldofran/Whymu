import SwiftUI

enum MuseumRoom: String, Hashable {
    case orbita, anatomy

    func title(english: Bool) -> String {
        switch self {
        case .orbita: "Órbita"
        case .anatomy: english ? "Anatomy" : "Anatomía"
        }
    }

    var identifier: String { "museum." + rawValue }
    var backdrop: UInt32 { self == .orbita ? 0xd5e7ea : 0xf3ddc9 }
}

enum MuseumDestination: Equatable {
    case room(MuseumRoom)
    case orbit(OrbitaEntry.Action)
    case arm

    init?(url: URL) {
        guard url.scheme?.lowercased() == "orbita", url.host?.lowercased() == "iss" else {
            return nil
        }
        self = .orbit(.liveISS)
    }
}

struct OrbitaEntry: Equatable {
    enum Action: Equatable {
        case liveISS, object(String), adventure(Adventure), quests, quest(FieldQuest)
    }

    let id = UUID()
    let action: Action
}

struct MuseumHost: View {
    private enum Sheet: String, Identifiable {
        case profiles, passport, guide

        var id: String { rawValue }
    }

    @Environment(PlayerStore.self) private var players
    @AppStorage("english") private var english = false
    @State private var room: MuseumRoom?
    @State private var previousRoom: MuseumRoom?
    @State private var sheet: Sheet?
    @State private var pendingDestination: MuseumDestination?
    @State private var sheetIsPresented = false
    @State private var orbitaEntry: OrbitaEntry?
    @State private var openArm = false
    @State private var showLoadingProgress = false

    var body: some View {
        Group {
            if players.isLoading {
                PlieguePaper()
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .background(MuseumStyle.wall)
                    .ignoresSafeArea()
                    .overlay(alignment: .bottom) {
                        if showLoadingProgress {
                            ProgressView(english ? "Loading explorers…" : "Cargando exploradores…")
                                .tint(MuseumStyle.ink)
                                .foregroundStyle(MuseumStyle.ink)
                                .padding()
                        }
                    }
                    .environment(\.colorScheme, .light)
                    .task {
                        // Keep the launch artwork uninterrupted for typical local loads.
                        do {
                            try await Task.sleep(for: .seconds(1))
                            showLoadingProgress = true
                        } catch { }
                    }
            } else {
                destinationView
            }
        }
        .preferredColorScheme(room == .orbita ? .dark : .light)
        .sheet(item: $sheet, onDismiss: resumeAfterSheet) { item in
            museumSheet(item).onAppear { sheetIsPresented = true }
        }
        .onOpenURL { url in
            if let destination = MuseumDestination(url: url) { go(to: destination) }
        }
        .onChange(of: players.isLoading) {
            if !players.isLoading { resumeNavigation() }
        }
    }

    @ViewBuilder private func museumSheet(_ item: Sheet) -> some View {
        switch item {
        case .profiles: ProfilePicker(english: english)
        case .passport:
            PassportView(english: english, openOrbit: { go(to: .orbit($0)) }, openArm: {
                go(to: .arm)
            })
        case .guide: PliegueStudio(english: english)
        }
    }

    @ViewBuilder private var destinationView: some View {
        switch room {
        case nil:
            MuseumLobby(
                restoredFocus: previousRoom, openRoom: { go(to: .room($0)) },
                openProfiles: { sheet = .profiles }, openPassport: { sheet = .passport },
                openGuide: { sheet = .guide })
        case .orbita:
            Explorer(entry: orbitaEntry, entryHandled: { id in
                if orbitaEntry?.id == id { orbitaEntry = nil }
            }, exit: returnToLobby)
        case .anatomy:
            AnatomyRoom(openArm: openArm, exit: returnToLobby, profiles: { sheet = .profiles })
        }
    }

    private func returnToLobby() {
        previousRoom = room
        pendingDestination = nil
        orbitaEntry = nil
        openArm = false
        room = nil
    }

    private func go(to destination: MuseumDestination) {
        pendingDestination = destination
        sheet = nil
        resumeNavigation()
    }

    private func resumeAfterSheet() {
        sheetIsPresented = false
        resumeNavigation()
    }

    private func resumeNavigation() {
        guard !players.isLoading, !sheetIsPresented, let destination = pendingDestination else { return }
        pendingDestination = nil
        switch destination {
        case .room(let room):
            orbitaEntry = nil
            openArm = false
            self.room = room
        case .orbit(let action):
            orbitaEntry = OrbitaEntry(action: action)
            openArm = false
            room = .orbita
        case .arm:
            orbitaEntry = nil
            openArm = true
            room = .anatomy
        }
    }
}
