import Foundation
import Testing
@testable import Whymu

struct MuseumRouteTests {
    @Test func entranceFoldsBeforeRevealingTheLobbyAndLandsOnTheGuide() {
        let screen = CGRect(x: 0, y: 0, width: 820, height: 1100)
        let guide = CGRect(x: 580, y: 150, width: 192, height: 145)
        func pose(_ time: Double) -> EntrancePose {
            EntrancePose(seconds: time, bounds: screen, target: guide)
        }

        #expect(pose(0).fold == 1)
        #expect(pose(0).center == CGPoint(x: screen.midX, y: screen.midY))
        var previous = pose(0)
        for frame in 1...180 {
            let current = pose(Double(frame) / 60)
            #expect(current.fold <= previous.fold)
            #expect(current.reveal >= previous.reveal)
            #expect(current.reveal == 0 || current.fold == 0)
            previous = current
        }
        let landed = pose(EntrancePose.duration)
        #expect(landed.reveal == 1)
        #expect(landed.center == CGPoint(x: guide.midX, y: guide.midY))
        #expect(abs(landed.width * landed.scale - guide.width) < 0.001)
        #expect(landed.wingBeat < 0.001)
    }

    @Test func recognizesWidgetURLAndIgnoresUnrelatedLinks() throws {
        let widget = try #require(URL(string: "orbita://iss"))
        let unknownRoom = try #require(URL(string: "orbita://Earth"))
        let website = try #require(URL(string: "https://iss"))
        #expect(MuseumDestination(url: widget) == .orbit(.liveISS))
        #expect(MuseumDestination(url: unknownRoom) == nil)
        #expect(MuseumDestination(url: website) == nil)
    }

    @Test func repeatedWidgetIntentsRemainDistinct() {
        let first = OrbitaEntry(action: .liveISS)
        let second = OrbitaEntry(action: .liveISS)
        #expect(first != second)
    }
}
