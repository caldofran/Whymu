import XCTest

@MainActor
final class AccessVisitTests: XCTestCase {
    private let app = XCUIApplication()

    override func setUp() async throws {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = UIDevice.current.userInterfaceIdiom == .pad ? .landscapeLeft : .portrait
        app.launchArguments = [
            "-WhymuUITest", "-ArmReduceMotion",
            "-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityM",
        ]
        app.launch()
    }

    override func tearDown() async throws {
        XCUIDevice.shared.orientation = .portrait
    }

    func testLargerTextAndReducedMotionSupportABilingualVisitWithEffectsOff() {
        let content = app.scrollViews.firstMatch
        reveal(button("museum.orbita"), in: content).tap()
        reveal(button("settings")).tap()
        let effects = app.switches["Efectos de sonido"].firstMatch
        let settings = app.collectionViews.firstMatch
        let effectsRow = reveal(effects, in: settings.exists ? settings : content)
        // SwiftUI can expose the whole labeled row as the switch. Tap its trailing control.
        let switchCenter = 1 - min(0.5, 25 / effectsRow.frame.width)
        effectsRow.coordinate(withNormalizedOffset: .init(dx: switchCenter, dy: 0.5)).tap()
        expectValue(effects, "0")
        reveal(button("Listo")).tap()
        reveal(button("museum.return")).tap()

        reveal(button("museum.anatomy"), in: content).tap()
        let arm = reveal(button("anatomy.arm.open"), in: content)
        XCTAssertEqual(arm.label, "Brazo derecho")
        capture("Anatomy overview - larger text")
        arm.tap()

        let next = reveal(button("motion.next"), in: content)
        let angle = app.staticTexts["motion.angle"]
        XCTAssertEqual(next.label, "Siguiente postura")
        XCTAssertGreaterThanOrEqual(next.frame.height, 44)
        XCTAssertFalse(button("motion.play").exists)
        next.tap()
        XCTAssertTrue(angle.wait(for: \.label, toEqual: "25°", timeout: 5))
        capture("Arm at 25 degrees - reduced motion and larger text")

        reveal(button("part.biceps"), in: content).tap()
        let selection = app.staticTexts["selection"]
        XCTAssertTrue(selection.wait(for: \.label, toEqual: "Bíceps", timeout: 5))
        XCTAssertEqual(reveal(button("anatomy.narration"), in: content).label, "Escuchar")
        reveal(button("anatomy.depth"), in: content).tap()
        reveal(app.descendants(matching: .any)["anatomy.depth.explore"].firstMatch).tap()
        expectValue(button("anatomy.depth"), "Explora")

        reveal(button("language")).tap()
        XCTAssertTrue(selection.wait(for: \.label, toEqual: "Biceps", timeout: 5))
        expectValue(button("anatomy.depth"), "Explore")
        XCTAssertEqual(reveal(button("anatomy.narration"), in: content).label, "Listen")
        XCTAssertTrue(angle.wait(for: \.label, toEqual: "25°", timeout: 5))

        let muscles = reveal(button("layer.muscles"), in: content)
        XCTAssertEqual(muscles.value as? String, "Visible")
        muscles.tap()
        expectValue(muscles, "Hidden")
        XCTAssertFalse(button("part.biceps").exists)
        XCTAssertFalse(selection.exists)
        XCTAssertTrue(angle.wait(for: \.label, toEqual: "25°", timeout: 5))

        reveal(button("anatomy.body.return")).tap()
        XCTAssertTrue(button("anatomy.arm.open").wait(for: \.label, toEqual: "Right arm", timeout: 8))
        reveal(button("museum.return")).tap()
        XCTAssertTrue(button("museum.anatomy").wait(for: \.label, toEqual: "Anatomy", timeout: 8))
    }

    private func button(_ identifier: String) -> XCUIElement {
        app.buttons[identifier].firstMatch
    }

    private func expectValue(_ element: XCUIElement, _ value: String) {
        let changed = XCTNSPredicateExpectation(predicate: NSPredicate(format: "value == %@", value), object: element)
        let result = XCTWaiter.wait(for: [changed], timeout: 5)
        XCTAssertEqual(result, .completed, "Expected \(value) from \(element.label), got \(String(describing: element.value))")
    }

    private func reveal(_ element: XCUIElement, in scroll: XCUIElement? = nil) -> XCUIElement {
        if let scroll, scroll.exists, scroll.frame.height > 0 {
            for _ in 0..<12 where !element.isHittable {
                let viewport = scroll.frame
                guard viewport.height > 0 else { break }
                let offset = element.exists ? (element.frame.midY - viewport.midY) / viewport.height : 0.5
                let distance = min(0.52, max(0.22, abs(offset)))
                let half = offset < 0 ? -distance / 2 : distance / 2
                let start = scroll.coordinate(withNormalizedOffset: .init(dx: 0.82, dy: 0.5 + half))
                let end = scroll.coordinate(withNormalizedOffset: .init(dx: 0.82, dy: 0.5 - half))
                start.press(forDuration: 0.05, thenDragTo: end, withVelocity: .slow, thenHoldForDuration: 0.15)
            }
        }
        XCTAssertTrue(element.waitForExistence(timeout: 8), "Missing control: \(element.debugDescription)")
        XCTAssertTrue(element.isHittable, "Control is out of view: \(element.debugDescription)")
        return element
    }

    private func capture(_ name: String) {
        let attachment = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }
}
