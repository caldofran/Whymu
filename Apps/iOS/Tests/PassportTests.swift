import Testing
@testable import Whymu

@MainActor
struct PassportTests {
    @Test func entriesKeepTheirRoutesAcrossLanguagesAndArchiveUnavailableIDs() throws {
        var explorer = ExplorerProfile()
        explorer.discoveries = ["Earth", "old-exhibit", "ISS"]
        explorer.medals = ["moons", "field", "old-medal"]
        explorer.stars = ["quest:rings", "quest:eclipses", "quest:future", "quiz:classic:Mercury:Earth:Mercury:Venus"]
        for english in [false, true] {
            let objects = PassportEntry.objects(for: explorer, english: english)
            #expect(Set(objects.map(\.id)) == ["orbita.Earth", "orbita.ISS", "orbita.old-exhibit"])
            let earth = try #require(objects.first { $0.id == "orbita.Earth" })
            #expect(earth.title == (english ? "Earth" : "Tierra"))
            #expect(earth.destination == .orbit(.object("Earth")))
            #expect(objects.first { $0.id == "orbita.old-exhibit" }?.destination == nil)
            let medals = PassportEntry.medals(for: explorer, english: english)
            let moons = try #require(medals.first { $0.id == "medal.moons" })
            #expect(moons.title == Adventure.moons.title(english))
            #expect(moons.destination == .orbit(.adventure(.moons)))
            #expect(medals.first { $0.id == "medal.field" }?.destination == .orbit(.quests))
            #expect(medals.first { $0.id == "medal.old-medal" }?.destination == nil)
            let quests = PassportEntry.quests(for: explorer, english: english)
            #expect(quests.map(\.id) == ["quest.rings", "quest.eclipses"])
            #expect(quests.map(\.title) == [FieldQuest.rings.title(english), FieldQuest.eclipses.title(english)])
            #expect(quests.map(\.destination) == [.orbit(.quest(.rings)), .orbit(.quest(.eclipses))])
            #expect(PassportEntry.elbow(english: english).id == "anatomy.elbow")
            #expect(PassportEntry.gravity(english: english, discovered: true).id == "experiment.gravity")
        }
    }

    @Test func experimentContentUsesTheSameGravityRatioInBothLanguages() {
        let experiment = Catalog.shared.experiment
        #expect(experiment.source.host() == "nssdc.gsfc.nasa.gov")
        #expect(abs(experiment.surfaceGravity.moon / experiment.surfaceGravity.earth - 1.0 / 6) < 0.003)
        #expect(experiment.words(true).observation.contains("one-sixth"))
        #expect(experiment.words(false).observation.contains("sexta parte"))
    }
}
