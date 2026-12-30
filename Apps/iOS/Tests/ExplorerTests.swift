import Foundation
import Testing

@testable import Whymu

@MainActor
struct ExplorerTests {
    @Test func travelsInBothDirectionsAndStopsAtLimits() {
        let clock = SimulationClock()
        let start = Date(timeIntervalSince1970: 1_767_123_456)
        clock.jump(start)
        #expect(!clock.live && !clock.playing)
        #expect(clock.instant(at: .distantFuture) == start)
        clock.setRate(86400, at: start)
        #expect(clock.instant(at: start.addingTimeInterval(2)) == start.addingTimeInterval(172800))
        clock.setRate(-86400, at: start.addingTimeInterval(2))
        #expect(clock.instant(at: start.addingTimeInterval(4)) == start)
        #expect(clock.instant(at: .distantFuture) == SimulationClock.limits.lowerBound)
        clock.stopAtLimit(clock.instant(at: .distantFuture))
        #expect(!clock.playing && clock.rate == 1)
        clock.step(1, fine: false)
        #expect(clock.playing && clock.rate > 0)
        clock.jump(.distantFuture)
        #expect(clock.instant() == SimulationClock.limits.upperBound)
        clock.setRate(3600)
        clock.stopAtLimit(clock.instant())
        #expect(!clock.playing && clock.rate == 1)
        clock.reset()
        #expect(clock.live && clock.playing && clock.rate == 1)
        #expect(clock.instant(at: start) == start)
    }

    @Test func catalogIncludesEveryAsset() async throws {
        let content = Catalog.shared
        #expect(Set(content.en.info.keys) == Set(OrbitStyle.objects))
        #expect(Set(content.es.info.keys) == Set(OrbitStyle.objects))
        #expect(content.en.events.map(\.time) == content.es.events.map(\.time))
        #expect(content.en.milestones.map(\.time) == content.es.milestones.map(\.time))
        #expect(content.en.missions.map(\.starID) == content.es.missions.map(\.starID))
        #expect(Set(content.en.missions.map(\.starID)).count == content.en.missions.count)
        for event in content.es.events + content.en.events {
            let resource = try #require(event.diagram)
            #expect(
                Bundle.main.url(forResource: resource, withExtension: "png", subdirectory: "Diagrams") != nil)
            #expect(event.diagramText?.isEmpty == false)
        }
        for name in OrbitStyle.objects where !["ISS", "Belt"].contains(name) {
            let texture = ["Earth": "earth_daymap", "Venus": "venus_atmosphere"][name] ?? name.lowercased()
            #expect(SolarArt.mapURL(texture) != nil)
            let thumbnail = await PlanetThumbnails.shared.image(for: name)
            #expect(thumbnail != nil)
        }
        #expect(SolarArt.mapURL("earth_clouds") != nil)
        for asset in ["sky.webp", "spark.wav", "cities.json", "LICENSE-SGP4", "LICENSE-AstronomyEngine"] {
            #expect(Bundle.main.url(forResource: asset, withExtension: nil) != nil)
        }
    }
}
