import Foundation
import Testing
@testable import Whymu

struct MuseumRouteTests {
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
