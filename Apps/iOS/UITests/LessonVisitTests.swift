import XCTest

@MainActor
final class LessonVisitTests: XCTestCase {
    let app = XCUIApplication()
    let device = XCUIDevice.shared

    override func setUp() async throws {
        continueAfterFailure = false
        device.orientation = UIDevice.current.userInterfaceIdiom == .pad ? .landscapeLeft : .portrait
        app.launchArguments = ["-WhymuUITest"]
        app.launchEnvironment["WHYMU_UI_TEST_OFFLINE"] = "1"
        app.launch()
        tap("museum.orbita")
        tap("missions")
    }

    override func tearDown() async throws { device.orientation = .portrait }

    private func tap(_ id: String) {
        let button = app.buttons[id].firstMatch
        if !button.exists { XCTAssertTrue(button.waitForExistence(timeout: 10), id) }
        if !button.isHittable { button.scrollToVisibleIfNeeded(in: app) }
        if !button.isEnabled { XCTAssertTrue(button.wait(for: \.isEnabled, toEqual: true, timeout: 4), id) }
        button.tap()
    }

    private func capture(_ name: String) {
        let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        shot.name = name
        shot.lifetime = .keepAlways
        add(shot)
    }

    func testDayAndNight() {
        tap("open.solar.light.home")
        XCTAssertTrue(app.buttons["lesson.reset"].waitForExistence(timeout: 8))
        capture("Earth-explore")
        tap("lesson.next")
        tap("lesson.next")
        XCTAssertTrue(app.buttons["lesson.challenge"].waitForExistence(timeout: 4))
        capture("Earth-midnight")
        tap("lesson.previous")
        tap("lesson.reset")
        tap("lesson.demo")
        tap("lesson.challenge")
        XCTAssertTrue(app.buttons["lesson.check"].waitForExistence(timeout: 4))
        capture("Earth-challenge")
        tap("lesson.option.night")
        tap("lesson.check")
        capture("Earth-retry")
        tap("lesson.hint")
        capture("Earth-hint")
        tap("lesson.explore")
        tap("lesson.challenge")
        XCTAssertTrue(app.buttons["lesson.option.night"].isSelected)
        tap("lesson.next")
        tap("lesson.check")
        XCTAssertFalse(app.buttons["lesson.save"].exists)
        tap("lesson.language")
        device.orientation = .portrait
        tap("lesson.option.day")
        tap("lesson.check")
        finish("Earth")
    }

    private func finish(_ name: String) {
        XCTAssertTrue(app.buttons["lesson.save"].waitForExistence(timeout: 6))
        capture(name + "-finding")
        tap("lesson.save")
        XCTAssertTrue(app.buttons["lesson.saved"].waitForExistence(timeout: 5))
        capture(name + "-saved")
        tap("lesson.show")
        XCTAssertTrue(app.buttons["lesson.return"].waitForExistence(timeout: 5))
        tap("lesson.compare")
        capture(name + "-show")
        tap("lesson.return")
        tap("lesson.replay")
        XCTAssertTrue(app.buttons["lesson.reset"].waitForExistence(timeout: 6))
        tap("lesson.back")
        XCTAssertTrue(app.buttons["open.solar.light.home"].waitForExistence(timeout: 6))
    }
}

private extension XCUIElement {
    func scrollToVisibleIfNeeded(in app: XCUIApplication) {
        for _ in 0..<8 where !isHittable {
            let below = frame.midY >= app.frame.midY
            let from = app.coordinate(withNormalizedOffset: .init(dx: 0.06, dy: below ? 0.78 : 0.34))
            let to = app.coordinate(withNormalizedOffset: .init(dx: 0.06, dy: below ? 0.48 : 0.64))
            from.press(forDuration: 0.05, thenDragTo: to)
        }
    }
}
