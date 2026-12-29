import XCTest

@MainActor
final class PassportUITests: XCTestCase {
    private let app = XCUIApplication()

    override func setUp() async throws {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = UIDevice.current.userInterfaceIdiom == .pad ? .landscapeLeft : .portrait
        app.launchArguments = ["-WhymuUITest"]
        app.launch()
    }

    override func tearDown() async throws {
        XCUIDevice.shared.orientation = .portrait
    }

    func testRevisitBothRoomsAcrossLanguagesAndExplorers() {
        addExplorer("Sol7", english: false)
        tap("museum.orbita")
        tap("objects")
        tap("object.Saturn")
        XCTAssertTrue(app.buttons["card.close"].waitForExistence(timeout: 8))
        tap("museum.return")

        tap("museum.anatomy")
        tap("anatomy.arm.open")
        tap("anatomy.challenge.start")
        tap("anatomy.challenge.predict.together")
        tap("anatomy.challenge.pose.start")
        tap("anatomy.challenge.pose.bent")
        tap("anatomy.challenge.check.together")
        XCTAssertTrue(element("anatomy.challenge.explanation").waitForExistence(timeout: 8))
        tap("museum.return")

        tap("museum.passport")
        expectCount("2 hallazgos")
        tap("passport.orbita.Saturn")
        XCTAssertTrue(app.buttons["card.close"].waitForExistence(timeout: 8))
        tap("museum.return")
        tap("language")
        tap("museum.passport")
        expectCount("2 discoveries")
        tap("passport.anatomy.elbow")
        XCTAssertTrue(element("motion.angle").wait(for: \.label, toEqual: "60°", timeout: 8))
        tap("anatomy.body.return")
        XCTAssertTrue(element("lab.scene").wait(for: \.label, toEqual: "3D body model", timeout: 20))
        tap("museum.return")

        addExplorer("Rio7", english: true)
        tap("museum.passport")
        expectCount("0 discoveries")
        XCTAssertFalse(element("passport.orbita.Saturn").exists)
        XCTAssertFalse(element("passport.anatomy.elbow").exists)
        tap("passport.close")
        tap("profiles")
        let sol = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Sol7")).firstMatch
        XCTAssertTrue(sol.waitForExistence(timeout: 8))
        sol.tap()
        tap("Done")
        tap("museum.passport")
        expectCount("2 discoveries")
    }

    func testExperimentComparesTwoPredictionsAndResetKeepsOneDiscovery() {
        tap("museum.passport")
        expectCount("0 hallazgos")
        tap("passport.experiment")
        let compare = app.buttons["experiment.compare"]
        XCTAssertTrue(compare.waitForExistence(timeout: 8))
        XCTAssertFalse(compare.isEnabled)
        XCTAssertFalse(element("experiment.moon").exists)

        tap("experiment.predict.same")
        tap("experiment.compare")
        XCTAssertTrue(element("experiment.result").waitForExistence(timeout: 8))
        XCTAssertTrue(element("experiment.moon").exists)
        tap("experiment.reset")
        XCTAssertFalse(element("experiment.moon").exists)
        XCTAssertTrue(compare.waitForExistence(timeout: 8))
        XCTAssertFalse(compare.isEnabled)

        tap("experiment.predict.less")
        tap("experiment.compare")
        XCTAssertTrue(element("experiment.result").waitForExistence(timeout: 8))
        XCTAssertTrue(app.staticTexts["Coincide con tu predicción."].exists)
        let back = app.navigationBars.buttons.firstMatch
        XCTAssertTrue(back.waitForExistence(timeout: 8))
        back.tap()
        expectCount("1 hallazgo")
        XCTAssertTrue(element("passport.experiment.gravity").exists)
        XCTAssertFalse(element("passport.experiment").exists)
    }

    func testRevisitAnEarnedQuestFromThePassport() {
        tap("museum.orbita")
        tap("objects")
        tap("object.Saturn")
        tap("card.close")
        tap("missions")
        let quest = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Encuentra los anillos")).firstMatch
        let board = app.scrollViews.firstMatch
        XCTAssertTrue(board.waitForExistence(timeout: 8))
        for _ in 0..<4 where !quest.isHittable { board.swipeUp() }
        XCTAssertTrue(quest.isHittable)
        quest.tap()
        tap("Recoger estrella")
        tap("Listo")
        tap("museum.return")
        tap("museum.passport")
        expectCount("1 hallazgo")
        tap("passport.quest.rings")
        XCTAssertTrue(app.staticTexts["Encuentra los anillos"].waitForExistence(timeout: 8))
        XCTAssertTrue(app.staticTexts["¡Estrella ganada!"].waitForExistence(timeout: 8))
        XCTAssertFalse(app.staticTexts["Aventuras de preguntas"].exists)
    }

    private func addExplorer(_ name: String, english: Bool) {
        tap("profiles")
        tap(english ? "Add explorer" : "Añadir explorador")
        let nameField = app.textFields.firstMatch
        XCTAssertTrue(nameField.waitForExistence(timeout: 8))
        nameField.tap()
        nameField.typeText(name + "\n")
        XCTAssertTrue(app.staticTexts[name].firstMatch.waitForExistence(timeout: 8))
        tap(english ? "Done" : "Listo")
    }

    private func element(_ identifier: String) -> XCUIElement {
        app.descendants(matching: .any)[identifier].firstMatch
    }

    private func tap(_ identifier: String) {
        let control = element(identifier)
        XCTAssertTrue(control.waitForExistence(timeout: 8), "Missing \(identifier)")
        if !control.isHittable {
            let scroll = app.scrollViews.firstMatch
            if scroll.exists, scroll.frame.height > 0 {
                for attempt in 0..<12 where !control.isHittable {
                    let delta = (control.frame.midY - scroll.frame.midY) / scroll.frame.height
                    if attempt == 4 || attempt == 8 {
                        if delta < 0 { scroll.swipeDown() } else { scroll.swipeUp() }
                        continue
                    }
                    let distance = min(0.52, max(0.22, abs(delta)))
                    let direction: CGFloat = delta < 0 ? -1 : 1
                    let start = scroll.coordinate(withNormalizedOffset: .init(dx: 0.8, dy: 0.5 + direction * distance / 2))
                    let end = scroll.coordinate(withNormalizedOffset: .init(dx: 0.8, dy: 0.5 - direction * distance / 2))
                    start.press(forDuration: 0.05, thenDragTo: end, withVelocity: .slow, thenHoldForDuration: 0.15)
                }
            }
        }
        XCTAssertTrue(control.isHittable, "Control is out of view: \(identifier)")
        control.tap()
    }

    private func expectCount(_ expected: String) {
        let count = app.staticTexts["passport.count"]
        XCTAssertTrue(count.wait(for: \.label, toEqual: expected, timeout: 8))
    }
}
