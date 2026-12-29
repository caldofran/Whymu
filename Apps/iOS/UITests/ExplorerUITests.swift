import XCTest

@MainActor
final class ExplorerUITests: XCTestCase {
    private let app = XCUIApplication()

    override func setUp() async throws {
        continueAfterFailure = false
        app.launchArguments = ["-WhymuUITest"]
        app.launch()
    }

    private func tap(_ id: String) {
        let button = app.buttons[id].firstMatch
        XCTAssertTrue(button.waitForExistence(timeout: 12), "Missing \(id)")
        button.tap()
    }

    private func capture(_ name: String) {
        let image = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        image.name = name
        image.lifetime = .keepAlways
        add(image)
    }

    func testPlanetsClockAndProfiles() {
        tap("museum.orbita")
        XCTAssertTrue(app.buttons["objects"].waitForExistence(timeout: 20))
        capture("Solar system")
        tap("objects")
        tap("object.Earth")
        XCTAssertTrue(app.buttons["card.close"].waitForExistence(timeout: 5))
        tap("language")
        XCTAssertTrue(app.buttons["card.close"].wait(for: \.label, toEqual: "Close", timeout: 5))
        capture("Earth in English")
        tap("card.close")
        tap("clock.pause")
        tap("clock.now")
        tap("profiles")
        XCTAssertTrue(app.staticTexts["Explorers"].waitForExistence(timeout: 5))
        capture("Profiles")
    }

    func testNicknameEntry() {
        tap("profiles")
        tap("Añadir explorador")
        let nickname = app.textFields.firstMatch
        XCTAssertTrue(nickname.waitForExistence(timeout: 5))
        nickname.tap()
        nickname.typeText("Luna7\n")
        XCTAssertTrue(app.staticTexts["Luna7"].firstMatch.waitForExistence(timeout: 5))
    }

    func testCreateExplorerFromEditorHeader() {
        tap("profiles")
        tap("Añadir explorador")
        let nickname = app.textFields["Tu apodo"]
        XCTAssertTrue(nickname.waitForExistence(timeout: 5))
        let confirm = app.buttons["Guardar"]
        XCTAssertFalse(confirm.isEnabled)
        nickname.tap()
        nickname.typeText("Luna7")
        XCTAssertEqual(nickname.value as? String, "Luna7")

        XCTAssertTrue(confirm.isEnabled)
        confirm.tap()

        XCTAssertTrue(app.staticTexts["Tripulación"].waitForExistence(timeout: 5))
        XCTAssertTrue(app.buttons["Editar a Luna7"].waitForExistence(timeout: 5))
    }

    func testWidgetOpensStation() throws {
        app.open(try XCTUnwrap(URL(string: "orbita://iss")))
        XCTAssertTrue(app.buttons["Ver estación"].waitForExistence(timeout: 12))
        XCTAssertTrue(app.buttons["clock.now"].exists)
    }

    func testStationAndEvents() {
        tap("museum.orbita")
        tap("iss")
        XCTAssertTrue(app.buttons["card.close"].waitForExistence(timeout: 8))
        capture("Station")
        tap("Ver estación")
        XCTAssertTrue(app.buttons["Seguir la ISS"].waitForExistence(timeout: 5))
        capture("Model")
        tap("card.close")
        tap("events")
        let event = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH 'event.'")).firstMatch
        XCTAssertTrue(event.waitForExistence(timeout: 5))
        event.tap()
        XCTAssertTrue(app.buttons["card.close"].waitForExistence(timeout: 5))
        capture("Event")
    }

    func testObservationModesWithoutPermissions() {
        tap("museum.orbita")
        tap("sky")
        XCTAssertTrue(app.buttons["sky.location"].waitForExistence(timeout: 8))
        capture("Sky")
        tap("Listo")
        tap("ar")
        XCTAssertTrue(app.staticTexts["Vista previa en 3D"].waitForExistence(timeout: 8))
        XCTAssertTrue(app.wait(for: .runningForeground, timeout: 5))
        // Wait for RealityKit to present its first frame on the simulator.
        RunLoop.current.run(until: Date().addingTimeInterval(3))
        capture("Tabletop preview")
        tap("Listo")
        XCTAssertTrue(app.buttons["objects"].waitForExistence(timeout: 8))
    }

    func testLandscapeAndTimeTravel() {
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        tap("museum.orbita")
        tap("clock.date")
        tap("Viajar a esta fecha")
        tap("clock.now")
        tap("objects")
        tap("object.Saturn")
        XCTAssertTrue(app.buttons["card.close"].waitForExistence(timeout: 8))
        capture("Saturn landscape")
        tap("card.close")
    }

    func testMissions() {
        tap("museum.orbita")
        tap("missions")
        let quiz = app.buttons.matching(NSPredicate(format: "label CONTAINS 'Gran viaje'")).firstMatch
        XCTAssertTrue(quiz.waitForExistence(timeout: 8))
        quiz.tap()
        tap("answer.Earth")
        tap("answer.Mercury")
        XCTAssertTrue(app.buttons["Siguiente pregunta"].waitForExistence(timeout: 5))
        capture("First star")
    }

    func testOfflineVisitRestoresArmAngleAndLanguageAfterRelaunch() {
        app.terminate()
        app.launchEnvironment["WHYMU_UI_TEST_STORE"] = UUID().uuidString
        app.launchEnvironment["WHYMU_UI_TEST_OFFLINE"] = "1"
        app.launch()

        tap("language")
        tap("museum.orbita")
        tap("iss")
        tap("ISS history")
        // The Cupola's arrival is outside the bundled elements' validity window,
        // even when a new set of elements ships with the app.
        tap("event.1265778360000")
        tap("iss")
        tap("iss.groundTrack")
        XCTAssertTrue(app.staticTexts["Demo orbit"].waitForExistence(timeout: 12))
        XCTAssertTrue(app.staticTexts["The path and numbers are an example for this time."].exists)
        tap("Done")
        tap("museum.return")

        tap("museum.anatomy")
        tap("anatomy.arm.open")
        let angle = app.staticTexts["motion.angle"]
        XCTAssertTrue(angle.wait(for: \.label, toEqual: "0°", timeout: 12))
        tap("motion.more")
        XCTAssertTrue(angle.wait(for: \.label, toEqual: "10°", timeout: 8))
        tap("museum.return")

        let anatomyDoor = app.buttons["museum.anatomy"]
        XCTAssertTrue(anatomyDoor.wait(for: \.label, toEqual: "Anatomy", timeout: 12))
        app.terminate()
        app.launch()
        XCTAssertTrue(anatomyDoor.wait(for: \.label, toEqual: "Anatomy", timeout: 12))
        tap("museum.anatomy")
        tap("anatomy.arm.open")
        XCTAssertTrue(angle.wait(for: \.label, toEqual: "10°", timeout: 12))
    }
}
