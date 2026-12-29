import Foundation
import Testing
import UIKit
@testable import Whymu

@MainActor
private final class TestExplorerCloud: NSObject, ExplorerCloudStore {
    var available = false
    var syncCalls = 0
    var dictionaryRepresentation: [String: Any] = [:]

    func synchronize() -> Bool {
        syncCalls += 1
        return available
    }

    func data(forKey key: String) -> Data? {
        dictionaryRepresentation[key] as? Data
    }

    func set(_ value: Any?, forKey key: String) {
        dictionaryRepresentation[key] = value
    }
}

@MainActor
struct GameTests {
    @Test func orderedProfileSavesSurviveReopening() async throws {
        let suite = "OrbitaGameTests." + UUID().uuidString
        let defaults = try #require(UserDefaults(suiteName: suite))
        let folder = FileManager.default.temporaryDirectory.appendingPathComponent(suite)
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        defer {
            defaults.removePersistentDomain(forName: suite)
            try? FileManager.default.removeItem(at: folder)
        }
        let url = folder.appendingPathComponent("Profiles.store")
        let id: UUID
        do {
            let store = PlayerStore(storeURL: url, defaults: defaults)
            await store.load()
            store.saveProfile(id: nil, name: "Sol", avatar: "⭐")
            store.saveProfile(id: nil, name: "Mei", avatar: "🚀")
            id = try #require(store.activeID)
            store.discover("Earth")
            store.saveProfile(id: id, name: "Luna", avatar: "🌙")
            store.discover("Jupiter")
            await store.waitForPendingSaves()
            #expect(!store.localSaveFailed)
        }
        let reopened = PlayerStore(storeURL: url, defaults: defaults)
        reopened.discover("ISS") // A widget can open the station before the database is ready.
        await reopened.load()
        await reopened.waitForPendingSaves()
        #expect(!reopened.localSaveFailed)
        #expect(reopened.profiles.count == 2)
        #expect(reopened.activeID == id)
        #expect(reopened.activeProfile?.name == "Luna")
        #expect(reopened.activeProfile?.avatar == "🌙")
        #expect(reopened.activeProfile?.discoveries == ["Earth", "Jupiter", "ISS"])
    }

    @Test func missionAndQuestGlyphsExist() {
        let glyphs = Adventure.allCases.map(\.glyph) + FieldQuest.allCases.map(\.glyph)
        for glyph in glyphs {
            #expect(UIImage(systemName: glyph) != nil, "Missing system symbol: \(glyph)")
        }
    }

    @Test func unavailableCloudKeepsProgressLocalAndOptOutStopsUploads() async throws {
        let suite = "OrbitaGameTests." + UUID().uuidString
        let defaults = try #require(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let cloud = TestExplorerCloud()
        var account: NSString?
        let store = PlayerStore(inMemory: true, defaults: defaults, makeCloud: { cloud }, currentCloudAccount: { account })
        await store.load()

        store.discover("Earth")
        #expect(store.cloudStatus == .off)
        #expect(cloud.syncCalls == 0)
        store.setSyncEnabled(true)
        #expect(!store.syncEnabled)
        #expect(store.cloudStatus == .unavailable)
        #expect(cloud.syncCalls == 0)

        account = "First"
        store.setSyncEnabled(true)
        store.discover("Mars")
        #expect(store.syncEnabled)
        #expect(store.cloudStatus == .unavailable)
        #expect(cloud.syncCalls == 1)
        #expect(cloud.dictionaryRepresentation.isEmpty)
        #expect(store.activeProfile?.discoveries == ["Earth", "Mars"])

        cloud.available = true
        store.setSyncEnabled(false)
        store.setSyncEnabled(true)
        #expect(store.cloudStatus == .active)
        let key = try #require(cloud.dictionaryRepresentation.keys.first)
        let saved = try #require(cloud.data(forKey: key))
        store.setSyncEnabled(false)
        store.discover("Jupiter")
        #expect(store.cloudStatus == .off)
        #expect(cloud.data(forKey: key) == saved)
        #expect(store.activeProfile?.discoveries == ["Earth", "Mars", "Jupiter"])
    }

    @Test func cloudConsentOnlyRestoresForTheSameAccount() async throws {
        let suite = "OrbitaGameTests." + UUID().uuidString
        let defaults = try #require(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let cloud = TestExplorerCloud()
        cloud.available = true
        do {
            let first = PlayerStore(inMemory: true, defaults: defaults, makeCloud: { cloud }, currentCloudAccount: { "First" as NSString })
            await first.load()
            first.saveProfile(id: nil, name: "Mei", avatar: "🚀")
            first.setSyncEnabled(true)
            #expect(first.cloudStatus == .active)
        }

        do {
            let same = PlayerStore(inMemory: true, defaults: defaults, makeCloud: { cloud }, currentCloudAccount: { "First" as NSString })
            await same.load()
            #expect(same.syncEnabled)
            #expect(same.cloudStatus == .active)
            #expect(same.activeProfile?.name == "Mei")
        }

        let different = PlayerStore(inMemory: true, defaults: defaults, makeCloud: { cloud }, currentCloudAccount: { "Second" as NSString })
        await different.load()
        #expect(!different.syncEnabled)
        #expect(different.cloudStatus == .accountChanged)
        #expect(different.profiles.isEmpty)
        #expect(cloud.syncCalls == 2)
    }

    @Test func explorersKeepTheirOwnProgress() async throws {
        let suite = "OrbitaGameTests." + UUID().uuidString
        let defaults = try #require(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let store = PlayerStore(inMemory: true, defaults: defaults)
        await store.load()

        store.saveProfile(id: nil, name: "  Mei  ", avatar: "🚀")
        let mei = try #require(store.activeID)
        store.discover("Earth")
        store.discover("Earth")
        store.discover("Jupiter")
        store.discover("Europa")
        store.discover("ISS")
        store.discover("unknown")
        store.visitEvent("lunar")
        store.earnQuest(FieldQuest.station.id, allQuests: FieldQuest.starIDs)

        store.saveProfile(id: nil, name: "Luz", avatar: "⭐")
        let luz = try #require(store.activeID)
        #expect(luz != mei)
        #expect(store.activeProfile?.discoveries.isEmpty == true)
        #expect(store.activeProfile?.stars.isEmpty == true)
        #expect(store.activeProfile?.events.isEmpty == true)
        #expect(store.activeProfile?.level == 1)
        #expect(store.avatar == "⭐")

        store.select(mei)
        #expect(store.activeProfile?.name == "Mei")
        #expect(store.activeProfile?.discoveries == ["Earth", "Jupiter", "Europa", "ISS"])
        #expect(store.activeProfile?.events == ["lunar"])
        #expect(store.activeProfile?.stars == [FieldQuest.station.id])
        #expect(store.activeProfile?.level == 2)
        #expect(store.avatar == "🚀")
        #expect(!store.localSaveFailed)
    }

    @Test func wrongAnswersAndReplayTrackQuizSeparatelyFromRewards() async throws {
        let suite = "OrbitaGameTests." + UUID().uuidString
        let defaults = try #require(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let store = PlayerStore(inMemory: true, defaults: defaults)
        await store.load()
        let pack = Adventure.ISS.id

        store.openISSQuiz()
        #expect(store.takeISSQuizRequest())
        #expect(!store.takeISSQuizRequest())

        store.answer(pack: pack, question: "first", choice: "Earth", correct: false)
        store.review(pack: pack, question: "first", allQuestions: ["first", "second"])
        #expect(store.quiz(pack).misses["first"] == ["Earth"])
        #expect(store.quiz(pack).reviewed.isEmpty)
        #expect(store.activeProfile?.stars.isEmpty == true)

        store.answer(pack: pack, question: "first", choice: "ISS", correct: true)
        #expect(store.quiz(pack).correct == ["first"])
        #expect(store.quiz(pack).reviewed.isEmpty)
        store.review(pack: pack, question: "first", allQuestions: ["first", "second"])
        #expect(store.quiz(pack).misses["first"] == nil)
        #expect(store.activeProfile?.medals.isEmpty == true)

        store.answer(pack: pack, question: "second", choice: "Earth", correct: true)
        store.review(pack: pack, question: "second", allQuestions: ["first", "second"])
        #expect(store.activeProfile?.medals == [pack])
        store.replay(pack)
        #expect(store.quiz(pack).round == 1)
        #expect(store.quiz(pack).correct.isEmpty)
        #expect(store.quiz(pack).reviewed.isEmpty)
        #expect(store.activeProfile?.medals == [pack])
        #expect(store.activeProfile?.stars == ["first", "second"])

        store.answer(pack: Adventure.classic.id, question: "first", choice: "ISS", correct: true)
        #expect(store.quiz(pack).correct.isEmpty)
        #expect(store.activeProfile?.stars == ["first", "second"])
    }

    @Test func cloudMergeCombinesProgressAndHonorsNewerReplay() {
        var local = ExplorerProfile()
        var remote = local
        local.discoveries.insert("Jupiter")
        remote.discoveries.insert("Europa")
        local.stars.insert("one")
        remote.stars.insert("two")
        remote.medals.insert("moons")
        remote.name = "Alex"
        remote.identityEdited = Date()
        local.quizzes["classic"] = QuizRun(round: 1, correct: ["one"], misses: ["three": ["Mars"]])
        remote.quizzes["classic"] = QuizRun(round: 1, correct: ["two"], misses: ["three": ["Earth"]])
        local.quizzes["moons"] = QuizRun(round: 2)
        remote.quizzes["moons"] = QuizRun(round: 1, correct: ["one"], reviewed: ["one"])

        let merged = local.merged(with: remote)
        #expect(merged == remote.merged(with: local))
        #expect(merged.name == "Alex")
        #expect(merged.discoveries == ["Jupiter", "Europa"])
        #expect(merged.stars == ["one", "two"])
        #expect(merged.medals == ["moons"])
        #expect(merged.quizzes["classic"]?.correct == ["one", "two"])
        #expect(merged.quizzes["classic"]?.misses["three"] == ["Mars", "Earth"])
        #expect(merged.quizzes["moons"]?.round == 2)
        #expect(merged.quizzes["moons"]?.correct.isEmpty == true)
    }

    @Test func allQuestionsHaveStableBilingualProgressKeys() {
        let catalog = Catalog.shared
        #expect(catalog.en.missions.count == 32)
        #expect(catalog.es.missions.count == 32)
        #expect(Set(catalog.en.missions.map(\.starID)).count == 32)
        for (adventure, expectedCount) in zip(Adventure.allCases, [14, 6, 6, 6, 3]) {
            let english = adventure.questions(in: catalog.en)
            let spanish = adventure.questions(in: catalog.es)
            #expect(english.count == expectedCount)
            #expect(english.map(\.starID) == spanish.map(\.starID))
        }
    }
}
