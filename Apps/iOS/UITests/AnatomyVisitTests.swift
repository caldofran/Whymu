import XCTest

@MainActor
final class AnatomyVisitTests: XCTestCase {
    private let app = XCUIApplication()

    override func setUp() async throws {
        continueAfterFailure = false
        app.launchArguments = ["-WhymuUITest"]
        XCUIDevice.shared.orientation = UIDevice.current.userInterfaceIdiom == .pad ? .landscapeLeft : .portrait
        app.launch()
    }

    override func tearDown() async throws {
        XCUIDevice.shared.orientation = .portrait
    }

    func testReturnThroughBodyRestoresArmAndRoomReentryKeepsAngle() {
        tap("museum.anatomy")
        let scene = element("anatomy.body.scene")
        XCTAssertTrue(scene.waitForExistence(timeout: 8))
        let tablet = UIDevice.current.userInterfaceIdiom == .pad
        scene.coordinate(withNormalizedOffset: CGVector(dx: tablet ? 0.38 : 0.35, dy: 0.40)).tap()
        let angle = element("motion.angle")
        XCTAssertTrue(angle.waitForExistence(timeout: 8))
        tap("motion.more")
        tap("layer.muscles")
        tap("view.left")
        tap("part.humerus")
        tap("anatomy.body.return")
        XCTAssertTrue(scene.waitForExistence(timeout: 8))
        tap("anatomy.arm.open")
        XCTAssertTrue(angle.wait(for: \.label, toEqual: "10°", timeout: 8))
        XCTAssertFalse(element("part.biceps").exists)
        XCTAssertEqual(element("selection").label, "Húmero")
        for _ in 0..<2 {
            tap("museum.return")
            tap("museum.anatomy")
            tap("anatomy.arm.open")
            XCTAssertTrue(angle.wait(for: \.label, toEqual: "10°", timeout: 8))
        }
    }

    func testChangingLanguageAndPausingPreservePredictionAndObservation() {
        tap("museum.anatomy")
        tap("anatomy.arm.open")
        tap("anatomy.challenge.start")
        tap("anatomy.challenge.predict.still")
        XCTAssertFalse(element("anatomy.challenge.check.together").exists)
        tap("anatomy.challenge.pose.start")
        tap("anatomy.challenge.pause")
        tap("language")
        tap("anatomy.challenge.resume")
        tap("anatomy.challenge.pose.bent")
        tap("anatomy.challenge.check.still")
        XCTAssertTrue(element("anatomy.challenge.feedback").waitForExistence(timeout: 8))
        tap("anatomy.challenge.clue")
        XCTAssertTrue(element("anatomy.challenge.hint").waitForExistence(timeout: 8))
        tap("anatomy.challenge.retry")
        tap("anatomy.challenge.check.together")
        XCTAssertTrue(element("anatomy.challenge.explanation").waitForExistence(timeout: 8))
        tap("anatomy.challenge.close")
        XCTAssertTrue(element("anatomy.challenge.start").wait(for: \.label, toEqual: "Replay challenge", timeout: 8))
    }

    func testSwitchingExplorersKeepsDraftAndDepthSeparate() {
        tap("museum.anatomy")
        tap("anatomy.arm.open")
        addExplorer("Luz7")
        tap("anatomy.depth")
        tap("anatomy.depth.explore")
        tap("anatomy.challenge.start")
        tap("anatomy.challenge.predict.together")
        tap("anatomy.challenge.pose.start")
        tap("anatomy.challenge.pose.bent")

        addExplorer("Mar7")
        let depth = element("anatomy.depth")
        XCTAssertTrue(depth.waitForExistence(timeout: 8))
        XCTAssertEqual(depth.value as? String, "Descubre")
        XCTAssertTrue(element("motion.angle").wait(for: \.label, toEqual: "0°", timeout: 8))
        XCTAssertTrue(element("anatomy.challenge.start").waitForExistence(timeout: 8))
        tap("profiles")
        let luz = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Luz7")).firstMatch
        XCTAssertTrue(luz.waitForExistence(timeout: 8))
        luz.tap()
        tap("Listo")

        XCTAssertTrue(depth.waitForExistence(timeout: 8))
        XCTAssertEqual(depth.value as? String, "Explora")
        XCTAssertTrue(element("motion.angle").wait(for: \.label, toEqual: "60°", timeout: 8))
        tap("anatomy.challenge.check.together")
        XCTAssertTrue(element("anatomy.challenge.explanation").waitForExistence(timeout: 8))
    }

    private func addExplorer(_ name: String) {
        tap("profiles")
        tap("Añadir explorador")
        let field = app.textFields.firstMatch
        XCTAssertTrue(field.waitForExistence(timeout: 8))
        field.tap()
        field.typeText(name + "\n")
        XCTAssertTrue(app.staticTexts[name].firstMatch.waitForExistence(timeout: 8))
        tap("Listo")
    }

    private func element(_ id: String) -> XCUIElement {
        app.descendants(matching: .any)[id].firstMatch
    }

    private func tap(_ id: String) {
        let item = element(id)
        XCTAssertTrue(item.waitForExistence(timeout: 8), id)
        if !item.isHittable {
            let scroll = app.scrollViews.firstMatch
            if scroll.exists {
                for _ in 0..<10 where !item.isHittable {
                    let delta = (item.frame.midY - scroll.frame.midY) / scroll.frame.height
                    let distance = min(0.52, max(0.22, abs(delta)))
                    let half = delta < 0 ? -distance / 2 : distance / 2
                    let start = scroll.coordinate(withNormalizedOffset: CGVector(dx: 0.8, dy: 0.5 + half))
                    let end = scroll.coordinate(withNormalizedOffset: CGVector(dx: 0.8, dy: 0.5 - half))
                    start.press(forDuration: 0.05, thenDragTo: end, withVelocity: .slow, thenHoldForDuration: 0.15)
                }
            }
        }
        XCTAssertTrue(item.isHittable, id)
        item.tap()
    }
}
