import XCTest

// To measure separately, select -only-testing:AnatomyLabUITests/ArmPerformanceTests.
@MainActor
final class ArmPerformanceTests: XCTestCase {
    private let app = XCUIApplication()

    override func setUp() async throws {
        continueAfterFailure = false
        if UIDevice.current.userInterfaceIdiom == .pad { XCUIDevice.shared.orientation = .landscapeLeft }
    }

    override func tearDown() async throws {
        app.terminate()
        XCUIDevice.shared.orientation = .portrait
    }

    func testFirstUsableArmLaunch() {
        let session = XCTMeasureOptions()
        session.iterationCount = 3
        session.invocationOptions = [.manuallyStart]
        measure(metrics: [XCTApplicationLaunchMetric(waitUntilResponsive: true), XCTClockMetric()], options: session) {
            app.terminate()
            startMeasuring()
            app.launch()
            waitForArm()
            tap("motion.more")
            XCTAssertTrue(app.staticTexts["motion.angle"].wait(for: \.label, toEqual: "10°", timeout: 5))
        }
    }

    func testReplayLayersAndBackgroundRecoveryMemory() {
        app.launch()
        waitForArm()
        let session = XCTMeasureOptions()
        session.iterationCount = 3
        measure(metrics: [XCTMemoryMetric(application: app)], options: session) {
            tap("reset")
            let angle = app.staticTexts["motion.angle"]
            let play = app.buttons["motion.play"]
            XCTAssertTrue(angle.wait(for: \.label, toEqual: "0°", timeout: 5))
            tap("motion.play")
            let moved = XCTNSPredicateExpectation(predicate: NSPredicate(format: "label != '0°'"), object: angle)
            XCTAssertEqual(XCTWaiter.wait(for: [moved], timeout: 5), .completed)
            XCTAssertTrue(play.wait(for: \.label, toEqual: "Pausa", timeout: 5))
            tap("motion.play")
            let paused = angle.label
            tap("layer.muscles")
            tap("layer.skin")
            tap("layer.skin")
            tap("layer.muscles")
            XCTAssertEqual(angle.label, paused)

            XCUIDevice.shared.press(.home)
            if app.state == .runningForeground {
                _ = app.wait(for: .runningBackground, timeout: 3)
            }
            XCTAssertNotEqual(app.state, .runningForeground)
            app.activate()
            XCTAssertTrue(adjustableAfterResume(pausedAngle: paused))
        }
    }

    private func waitForArm() {
        let scene = app.descendants(matching: .any)["scene"].firstMatch
        XCTAssertTrue(scene.waitForExistence(timeout: 12))
        XCTAssertTrue(app.buttons["motion.more"].waitForExistence(timeout: 5))
    }

    private func adjustableAfterResume(pausedAngle: String) -> Bool {
        let angle = app.staticTexts["motion.angle"]
        guard angle.wait(for: \.label, toEqual: pausedAngle, timeout: 5) else { return false }
        let increase = pausedAngle != "100°"
        tap(increase ? "motion.more" : "motion.less")
        return angle.label != pausedAngle
    }

    private func tap(_ id: String) {
        let control = app.buttons[id]
        XCTAssertTrue(control.waitForExistence(timeout: 5), "Missing \(id)")
        if !control.isHittable {
            let scroll = app.scrollViews.firstMatch
            if control.frame.midY < scroll.frame.midY {
                scroll.swipeDown()
            } else {
                scroll.swipeUp()
            }
        }
        XCTAssertTrue(control.isHittable, "Control is out of view: \(id)")
        control.tap()
    }
}
