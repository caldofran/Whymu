import Foundation
import Testing
import UIKit
@testable import Whymu

struct MuseumRouteTests {
    @MainActor @Test func launchScreenMatchesTheFirstPaperFrame() throws {
        let name = try #require(Bundle.main.object(forInfoDictionaryKey: "UILaunchStoryboardName") as? String)
        let storyboard = UIStoryboard(name: name, bundle: .main)
        for width in [UIUserInterfaceSizeClass.compact, .regular] {
            let controller = try #require(storyboard.instantiateInitialViewController())
            controller.traitOverrides.horizontalSizeClass = width
            let view = try #require(controller.view)
            view.frame = CGRect(x: 0, y: 0, width: width == .compact ? 390 : 820, height: 840)
            view.layoutIfNeeded()
            let paper = try #require(view.subviews.compactMap { $0 as? UIImageView }.first)
            let side = PlieguePaper.side(for: width == .compact ? .compact : .regular)
            #expect(paper.image != nil)
            #expect(paper.center == CGPoint(x: view.bounds.midX, y: view.bounds.midY))
            #expect(paper.bounds.size == CGSize(width: side, height: side))
        }
    }

    @Test func entranceFoldsBeforeRevealingTheLobbyAndLandsOnTheGuide() {
        let screen = CGRect(x: 0, y: 0, width: 820, height: 1100)
        let guide = CGRect(x: 580, y: 150, width: 192, height: 145)
        func pose(_ time: Double) -> EntrancePose {
            EntrancePose(seconds: time, bounds: screen, target: guide)
        }

        #expect(pose(0).artworkOpacity == 1)
        #expect(pose(0).fold == 1)
        #expect(pose(0).center == CGPoint(x: screen.midX, y: screen.midY))
        var previous = pose(0)
        for frame in 1...180 {
            let current = pose(Double(frame) / 60)
            #expect(current.artworkOpacity <= previous.artworkOpacity)
            if current.artworkOpacity > 0 {
                #expect(current.fold == 1)
                #expect(current.takeoff == 0)
            }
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
