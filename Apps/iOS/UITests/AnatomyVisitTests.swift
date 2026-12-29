import XCTest

@MainActor
final class AnatomyVisitTests: XCTestCase {
    private let app = XCUIApplication()
    private var scene: XCUIElement { element("lab.scene") }
    private var atlasSelection: XCUIElement { app.staticTexts["lab.selection"] }

    override func setUp() async throws {
        continueAfterFailure = false
        app.launchArguments = ["-WhymuUITest"]
        XCUIDevice.shared.orientation = UIDevice.current.userInterfaceIdiom == .pad ? .landscapeLeft : .portrait
        app.launch()
    }

    override func tearDown() async throws {
        XCUIDevice.shared.orientation = .portrait
    }

    func testReturnThroughAtlasRestoresLayerSelectionAndArmAngle() {
        tap("museum.anatomy")
        XCTAssertTrue(scene.waitForExistence(timeout: 20))
        XCTAssertEqual(scene.label, "Modelo del cuerpo en 3D")
        tap("lab.layer.Bones")
        tap("lab.parts")
        tap("lab.part.heart")
        XCTAssertTrue(atlasSelection.wait(for: \.label, toEqual: "Corazón · paredes", timeout: 8))
        capture("Atlas de Anatomía · corazón")

        tap("anatomy.arm.open")
        let angle = element("motion.angle")
        XCTAssertTrue(angle.waitForExistence(timeout: 8))
        tap("motion.more")
        tap("layer.muscles")
        tap("view.left")
        tap("part.humerus")
        tap("anatomy.body.return")
        XCTAssertTrue(scene.waitForExistence(timeout: 20))
        XCTAssertEqual(element("lab.layer.Bones").value as? String, "Desactivada")
        XCTAssertTrue(atlasSelection.wait(for: \.label, toEqual: "Corazón · paredes", timeout: 8))
        tap("language")
        XCTAssertEqual(scene.label, "3D body model")
        XCTAssertEqual(element("lab.layer.Bones").value as? String, "Off")
        XCTAssertTrue(atlasSelection.wait(for: \.label, toEqual: "Heart walls", timeout: 8))
        capture("Anatomy atlas · restored selection in English")

        tap("lab.layer.Organs")
        XCTAssertFalse(atlasSelection.exists)
        tap("lab.layer.Bones")
        tap("lab.parts")
        XCTAssertFalse(element("lab.part.heart").exists)
        tap("lab.done")

        tap("anatomy.arm.open")
        XCTAssertTrue(angle.wait(for: \.label, toEqual: "10°", timeout: 8))
        XCTAssertFalse(element("part.biceps").exists)
        XCTAssertEqual(element("selection").label, "Humerus")
        for _ in 0..<2 {
            tap("museum.return")
            tap("museum.anatomy")
            tap("anatomy.arm.open")
            XCTAssertTrue(angle.wait(for: \.label, toEqual: "10°", timeout: 8))
        }
    }

    func testHeartComparisonLeavesTheElbowChallengeAvailableAndPassportEmpty() {
        tap("museum.anatomy")
        XCTAssertTrue(scene.waitForExistence(timeout: 20))
        tap("lab.layer.Muscles")
        tap("lab.heart")
        XCTAssertEqual(element("lab.heart").label, "Mostrar el corazón")
        XCTAssertEqual(scene.value as? String, "Primer plano")
        tap("language")
        tap("lab.heart")
        XCTAssertTrue(atlasSelection.wait(for: \.label, toEqual: "Heart walls", timeout: 8))
        XCTAssertEqual(element("lab.layer.Bones").value as? String, "Off")
        capture("Anatomy atlas · heart after hiding the ribs")

        tap("anatomy.arm.open")
        XCTAssertTrue(element("anatomy.challenge.start").wait(for: \.label, toEqual: "Try a challenge", timeout: 8))
        XCTAssertFalse(element("anatomy.challenge.explanation").exists)
        tap("anatomy.body.return")
        XCTAssertTrue(scene.waitForExistence(timeout: 20))
        XCTAssertEqual(element("lab.heart").label, "Show the ribs again")

        tap("lab.heart")
        XCTAssertEqual(element("lab.layer.Bones").value as? String, "On")
        tap("lab.stopHeart")
        XCTAssertEqual(scene.value as? String, "Whole body")
        XCTAssertEqual(element("lab.layer.Muscles").value as? String, "On")

        tap("museum.return")
        tap("museum.passport")
        XCTAssertTrue(element("passport.count").wait(for: \.label, toEqual: "0 discoveries", timeout: 8))
        XCTAssertFalse(element("passport.anatomy.elbow").exists)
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
        addExplorer("Luz7")
        XCTAssertTrue(scene.waitForExistence(timeout: 20))
        tap("lab.layer.Muscles")
        tap("anatomy.arm.open")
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

        tap("anatomy.body.return")
        XCTAssertTrue(scene.waitForExistence(timeout: 20))
        XCTAssertEqual(element("lab.layer.Muscles").value as? String, "Desactivada")
        tap("profiles")
        let luz = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Luz7")).firstMatch
        XCTAssertTrue(luz.waitForExistence(timeout: 8))
        luz.tap()
        tap("Listo")
        XCTAssertEqual(element("lab.layer.Muscles").value as? String, "Activada")
        tap("anatomy.arm.open")
        XCTAssertTrue(depth.waitForExistence(timeout: 8))
        XCTAssertEqual(depth.value as? String, "Explora")
        XCTAssertTrue(element("motion.angle").wait(for: \.label, toEqual: "60°", timeout: 8))
        tap("anatomy.challenge.check.together")
        XCTAssertTrue(element("anatomy.challenge.explanation").waitForExistence(timeout: 8))
    }

    func testPortraitAtlasReachesArmAndMuseumControls() {
        XCUIDevice.shared.orientation = .portrait
        tap("museum.anatomy")
        XCTAssertTrue(scene.waitForExistence(timeout: 20))
        let window = app.windows.firstMatch.frame
        XCTAssertLessThan(window.width, window.height)
        for id in ["museum.return", "profiles", "language", "anatomy.arm.open"] {
            let control = element(id)
            XCTAssertTrue(control.isHittable, id)
            XCTAssertGreaterThanOrEqual(control.frame.height, 44, id)
        }
        capture("Anatomía · atlas en vertical")
        tap("language")
        XCTAssertEqual(element("anatomy.arm.open").label, "Right arm")
        tap("lab.layer.Muscles")
        XCTAssertEqual(element("lab.layer.Muscles").value as? String, "On")
        tap("lab.expand")
        XCTAssertEqual(scene.label, "3D body model")
        tap("lab.collapse")
        tap("anatomy.arm.open")
        XCTAssertTrue(element("motion.angle").wait(for: \.label, toEqual: "0°", timeout: 8))
        tap("anatomy.body.return")
        XCTAssertTrue(scene.waitForExistence(timeout: 20))
        tap("museum.return")
        XCTAssertTrue(element("museum.anatomy").wait(for: \.label, toEqual: "Anatomy", timeout: 8))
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
        // Atlas controls can be hittable while the model is still loading.
        if !item.isEnabled {
            XCTAssertTrue(item.wait(for: \.isEnabled, toEqual: true, timeout: 20), id)
        }
        if !item.isHittable {
            let containingScroll = app.scrollViews.containing(.any, identifier: id).firstMatch
            let scroll = containingScroll.exists ? containingScroll : app.scrollViews.firstMatch
            if scroll.exists, scroll.frame.height > 0 {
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

    private func capture(_ name: String) {
        let attachment = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }
}
