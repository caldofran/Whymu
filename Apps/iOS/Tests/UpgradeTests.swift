import Foundation
import SwiftData
import Testing
@testable import Whymu

// Fictional explorers written in the Órbita v1 Codable layout, including real quiz and quest keys.
private let luzJSON = """
{
  "id": "9238A292-3222-4F39-AE9D-52BD21D91349",
  "created": 788920000,
  "name": "Luz",
  "avatar": "🌙",
  "identityEdited": 788920120,
  "discoveries": ["Saturn", "Moon"],
  "events": ["solar"],
  "stars": ["quest:rings", "quiz:classic:Mercury:Earth:Mercury:Venus"],
  "medals": [],
  "quizzes": {
    "classic": {
      "round": 0,
      "correct": ["quiz:classic:Mercury:Earth:Mercury:Venus"],
      "reviewed": [],
      "misses": {"quiz:classic:Venus:Mars:Mercury:Venus": ["Mercury"]}
    }
  }
}
"""

private let kaiJSON = """
{
  "id": "A307D74E-9D91-4505-82C0-D953CEDB8481",
  "created": 788930000,
  "name": "Kai",
  "avatar": "🪐",
  "identityEdited": 788930400,
  "discoveries": ["Earth", "Jupiter", "Io"],
  "events": ["lunar"],
  "stars": [
    "quiz:moons:Callisto:Callisto:Europa:Ganymede",
    "quiz:moons:Moon:Ganymede:Io:Moon",
    "quiz:moons:Europa:Callisto:Europa:Io",
    "quiz:moons:Io:Callisto:Europa:Io",
    "quiz:moons:Ganymede:Callisto:Ganymede:Io",
    "quiz:moons:Jupiter:Earth:Jupiter:Saturn"
  ],
  "medals": ["moons"],
  "quizzes": {
    "moons": {
      "round": 1,
      "correct": [],
      "reviewed": [],
      "misses": {"quiz:moons:Callisto:Callisto:Europa:Ganymede": ["Europa"]}
    }
  }
}
"""

private struct LegacyPayload: Codable, Equatable {
    var id: UUID
    var created: Date
    var name: String
    var avatar: String
    var identityEdited: Date
    var discoveries, events, stars, medals: Set<String>
    var quizzes: [String: QuizRun]
}

@MainActor
private final class UpgradeCloud: ExplorerCloudStore {
    var dictionaryRepresentation: [String: Any] = [:]
    func synchronize() -> Bool { true }
    func data(forKey key: String) -> Data? { dictionaryRepresentation[key] as? Data }
    func set(_ value: Any?, forKey key: String) { dictionaryRepresentation[key] = value }
}

@MainActor
struct UpgradeTests {
    @Test func legacyProfilesReopenAndTheWidgetOnlyAddsOneDiscovery() async throws {
        let suite = "OrbitaUpgradeTests." + UUID().uuidString
        let defaults = try #require(UserDefaults(suiteName: suite))
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(suite)
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        defer {
            defaults.removePersistentDomain(forName: suite)
            try? FileManager.default.removeItem(at: folder)
        }
        let url = folder.appendingPathComponent("OrbitaExplorers.store")
        let luz = try legacy(luzJSON)
        let kai = try legacy(kaiJSON)
        try seedStore(at: url)
        defaults.set(kai.id.uuidString, forKey: "orbita.activeExplorer")

        do {
            let players = PlayerStore(storeURL: url, defaults: defaults)
            players.discover("ISS")
            players.discover("ISS")
            await players.load()
            #expect(players.activeID == kai.id)
            #expect(players.activeProfile?.discoveries == kai.discoveries.union(["ISS"]))
            #expect(players.activeProfile?.stars == kai.stars)
            #expect(players.activeProfile?.medals == ["moons"])
            #expect(players.quiz("moons") == kai.quizzes["moons"])
            #expect(players.activeProfile?.stars.contains(FieldQuest.jupiter.id) == false)
            #expect(FieldQuest.jupiter.bodyIDs.filter { kai.discoveries.contains($0) } == ["Jupiter", "Io"])
            #expect(players.depth(for: "orbita") == .discover)
            #expect(players.depth(for: "anatomy") == .discover)

            players.setDepth(.explore, for: "anatomy")
            players.saveArmAngle(58)
            players.completeActivity("anatomy.elbow")
            players.completeActivity("anatomy.elbow")
            players.completeActivity("experiment.gravity")
            players.discover("ISS")
            #expect(players.activeProfile?.discoveries.count == kai.discoveries.count + 1)
            #expect(players.activeProfile?.level == 3)

            players.select(luz.id)
            #expect(players.activeProfile?.discoveries == luz.discoveries)
            #expect(players.quiz("classic") == luz.quizzes["classic"])
            #expect(players.activeProfile?.events == ["solar"])
            #expect(players.activeProfile?.stars.contains(FieldQuest.eclipses.id) == false)
            #expect(!players.hasCompleted("anatomy.elbow"))
            #expect(players.armAngle == 0)
            players.setDepth(.explore, for: "orbita")
            defaults.set(true, forKey: "english")
            #expect(players.depth(for: "orbita") == .explore)
            #expect(players.depth(for: "anatomy") == .discover)
            await players.waitForPendingSaves()
            #expect(!players.localSaveFailed)
        }

        do {
            let reopened = PlayerStore(storeURL: url, defaults: defaults)
            await reopened.load()
            #expect(!reopened.localSaveFailed)
            #expect(reopened.profiles.count == 2)
            #expect(reopened.activeID == luz.id)
            #expect(reopened.depth(for: "orbita") == .explore)
            #expect(reopened.depth(for: "anatomy") == .discover)
            #expect(!reopened.hasCompleted("experiment.gravity"))
            reopened.select(kai.id)
            #expect(reopened.depth(for: "orbita") == .discover)
            #expect(reopened.depth(for: "anatomy") == .explore)
            #expect(reopened.armAngle == 58)
            #expect(reopened.activeProfile?.museum?.activities == ["anatomy.elbow", "experiment.gravity"])
            #expect(reopened.activeProfile?.discoveries.count == kai.discoveries.count + 1)
        }

        // The pre-museum reader can still decode the updated rows using every original field.
        let legacyRows = try autoreleasepool {
            let context = ModelContext(try container(at: url))
            return try context.fetch(FetchDescriptor<LocalExplorer>()).map {
                try JSONDecoder().decode(LegacyPayload.self, from: $0.payload)
            }
        }
        var kaiAfterWidget = kai
        kaiAfterWidget.discoveries.insert("ISS")
        #expect(legacyRows.first { $0.id == luz.id } == luz)
        #expect(legacyRows.first { $0.id == kai.id } == kaiAfterWidget)
    }

    @Test func oldCloudPayloadMergesWithoutErasingMuseumFields() async throws {
        let suite = "OrbitaUpgradeTests." + UUID().uuidString
        let defaults = try #require(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let kai = try legacy(kaiJSON)
        let cloud = UpgradeCloud()
        let key = "orbita.explorer.v1." + kai.id.uuidString
        cloud.set(Data(kaiJSON.utf8), forKey: key)
        let players = PlayerStore(
            inMemory: true, defaults: defaults, makeCloud: { cloud },
            currentCloudAccount: { "Fictional account" as NSString })
        await players.load()
        players.setSyncEnabled(true)
        #expect(players.cloudStatus == .active)
        #expect(players.activeProfile?.id == kai.id)
        players.setDepth(.explore, for: "anatomy")
        players.completeActivity("anatomy.elbow")
        players.saveArmAngle(34)
        players.setSyncEnabled(false)

        // Simulate an older device saving more Órbita progress while this one is offline.
        var olderDevice = kai
        olderDevice.discoveries.insert("Callisto")
        cloud.set(try JSONEncoder().encode(olderDevice), forKey: key)
        players.setSyncEnabled(true)
        let synced = try #require(cloud.data(forKey: key))
        let profile = try JSONDecoder().decode(ExplorerProfile.self, from: synced)
        #expect(players.activeProfile == profile)
        #expect(profile.discoveries == kai.discoveries.union(["Callisto"]))
        #expect(profile.stars == kai.stars)
        #expect(profile.medals == kai.medals)
        #expect(profile.quizzes == kai.quizzes)
        #expect(players.depth(for: "anatomy") == .explore)
        #expect(players.hasCompleted("anatomy.elbow"))
        #expect(players.armAngle == 34)
        #expect(try JSONDecoder().decode(LegacyPayload.self, from: synced) == olderDevice)
    }

    @Test func museumMergeKeepsIndependentRoomsAndResolvesTies() {
        let old = Date(timeIntervalSinceReferenceDate: 700_000_000)
        let recent = old.addingTimeInterval(30)
        var left = ExplorerProfile()
        var right = left
        left.museum = MuseumProgress(
            roomDepths: ["anatomy": .init(value: "explore", edited: old), "orbita": .init(value: "explore", edited: recent)],
            armAngle: .init(value: 40, edited: recent), activities: ["anatomy.elbow"])
        right.museum = MuseumProgress(
            roomDepths: ["anatomy": .init(value: "discover", edited: recent), "future-room": .init(value: "future-depth", edited: recent)],
            armAngle: .init(value: 60, edited: recent), activities: ["experiment.gravity"])

        let merged = left.merged(with: right)
        #expect(merged == right.merged(with: left))
        #expect(merged.merged(with: left) == merged)
        #expect(merged.museum?.roomDepths?["orbita"]?.value == "explore")
        #expect(merged.museum?.roomDepths?["anatomy"]?.value == "discover")
        #expect(merged.museum?.roomDepths?["future-room"]?.value == "future-depth")
        #expect(merged.museum?.armAngle?.value == 40)
        #expect(merged.museum?.activities == ["anatomy.elbow", "experiment.gravity"])
    }

    private func legacy(_ json: String) throws -> LegacyPayload {
        try JSONDecoder().decode(LegacyPayload.self, from: Data(json.utf8))
    }

    private func container(at url: URL) throws -> ModelContainer {
        let schema = Schema([LocalExplorer.self])
        let configuration = ModelConfiguration("OrbitaExplorers", schema: schema, url: url, cloudKitDatabase: .none)
        return try ModelContainer(for: schema, configurations: [configuration])
    }

    private func seedStore(at url: URL) throws {
        try autoreleasepool {
            let context = ModelContext(try container(at: url))
            for json in [luzJSON, kaiJSON] {
                context.insert(LocalExplorer(id: try legacy(json).id, payload: Data(json.utf8)))
            }
            try context.save()
        }
    }
}
