import XCTest

@MainActor
final class MuseumUITests: XCTestCase {
    private let app = XCUIApplication()

    override func setUp() async throws {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = .portrait
        app.launchArguments = ["-WhymuUITest"]
    }

    override func tearDown() async throws {
        XCUIDevice.shared.orientation = .portrait
    }

    func testSkipFlightAndReturnWithoutReplaying() throws {
        try XCTSkipIf(UIAccessibility.isReduceMotionEnabled)
        app.launch()
        let skip = app.buttons["museum.entrance.skip"]
        XCTAssertTrue(skip.waitForExistence(timeout: 5))
        XCTAssertFalse(app.buttons["museum.orbita"].exists)
        skip.tap()
        tap("museum.anatomy")
        tap("museum.return")
        XCTAssertFalse(skip.exists)
        XCTAssertTrue(app.buttons["museum.guide"].waitForExistence(timeout: 5))
    }

    func testRoomRoundTripsAndArtwork() {
        app.launch()
        for orientation: UIDeviceOrientation in [.portrait, .landscapeLeft] {
            XCUIDevice.shared.orientation = orientation
            let orbit = app.buttons["museum.orbita"]
            XCTAssertTrue(orbit.waitForExistence(timeout: 12))
            XCTAssertGreaterThanOrEqual(orbit.frame.height, 44)
            capture(orientation == .portrait ? "Museum portrait" : "Museum landscape")
            tap("museum.orbita")
            XCTAssertTrue(app.buttons["objects"].waitForExistence(timeout: 10))
            XCTAssertFalse(orbit.exists)
            tap("museum.return")
            let anatomy = app.buttons["museum.anatomy"]
            XCTAssertTrue(anatomy.waitForExistence(timeout: 8))
            XCTAssertGreaterThanOrEqual(anatomy.frame.height, 44)
            tap("museum.anatomy")
            XCTAssertTrue(app.buttons["anatomy.arm.open"].waitForExistence(timeout: 8))
            XCTAssertFalse(app.buttons["objects"].exists)
            tap("museum.return")
            XCTAssertTrue(anatomy.waitForExistence(timeout: 8))
        }
    }

    func testLanguageAndDepthSurviveBackgroundAndRoomReturn() {
        app.launch()
        tap("museum.orbita")
        tap("objects")
        tap("object.Earth")
        XCTAssertTrue(app.staticTexts["orbita.intro"].waitForExistence(timeout: 8))
        XCTAssertFalse(app.staticTexts["orbita.fact"].exists)
        tap("orbita.depth.explore")
        XCTAssertTrue(app.staticTexts["orbita.fact"].waitForExistence(timeout: 8))
        tap("language")
        tap("clock.pause")
        XCTAssertTrue(app.buttons["clock.pause"].wait(for: \.label, toEqual: "Play", timeout: 5))

        XCUIDevice.shared.press(.home)
        app.activate()
        XCTAssertTrue(app.buttons["clock.pause"].wait(for: \.label, toEqual: "Play", timeout: 5))
        XCTAssertTrue(app.staticTexts["orbita.fact"].exists)
        tap("museum.return")
        XCTAssertTrue(app.buttons["museum.anatomy"].wait(for: \.label, toEqual: "Anatomy", timeout: 8))
        tap("museum.anatomy")
        XCTAssertTrue(app.buttons["anatomy.arm.open"].wait(for: \.label, toEqual: "Right arm", timeout: 8))
        tap("museum.return")
        tap("museum.orbita")
        XCTAssertFalse(app.buttons["card.close"].exists)
        XCTAssertTrue(app.buttons["clock.pause"].wait(for: \.label, toEqual: "Pause", timeout: 5))
        tap("objects")
        tap("object.Earth")
        XCTAssertTrue(app.staticTexts["orbita.fact"].waitForExistence(timeout: 8))
    }

    func testWidgetOpensFromAnatomyAndDismissesPresentations() throws {
        app.launch()
        tap("museum.anatomy")
        tap("profiles")
        XCTAssertTrue(app.staticTexts["Exploradores"].waitForExistence(timeout: 8))
        addExplorer("Vega")

        let url = try XCTUnwrap(URL(string: "orbita://iss"))
        app.open(url)
        assertLiveISS()
        XCTAssertFalse(app.staticTexts["Exploradores"].exists)
        tap("clock.pause")
        tap("objects")
        XCTAssertTrue(app.buttons["object.Earth"].waitForExistence(timeout: 8))
        app.open(url)
        assertLiveISS()
        XCTAssertFalse(app.buttons["object.Earth"].exists)
        tap("Velocidad del tiempo")
        tap("1 año/s")
        tap("iss.groundTrack")
        let mapSheet = app.scrollViews["iss.groundTrack.sheet"]
        XCTAssertTrue(mapSheet.waitForExistence(timeout: 8))
        XCTAssertTrue(app.staticTexts["Órbita de ejemplo"].waitForExistence(timeout: 8))
        app.open(url)
        assertLiveISS()
        XCTAssertFalse(mapSheet.exists)
        tap("sky")
        XCTAssertTrue(app.buttons["sky.location"].waitForExistence(timeout: 8))
        app.open(url)
        assertLiveISS()
        XCTAssertFalse(app.buttons["sky.location"].exists)
        tap("museum.return")
        tap("museum.passport")
        XCTAssertTrue(app.staticTexts["passport.count"].wait(for: \.label, toEqual: "1 hallazgo", timeout: 8))
    }

    func testColdWidgetLaunchRestoresTheSavedExplorer() throws {
        app.launchEnvironment["WHYMU_UI_TEST_STORE"] = UUID().uuidString
        app.launch()
        tap("profiles")
        addExplorer("Luz")
        addExplorer("Kai")
        tap("Listo")
        tap("language")
        XCUIDevice.shared.press(.home)
        app.terminate()
        XCTAssertEqual(app.state, .notRunning)

        app.open(try XCTUnwrap(URL(string: "orbita://iss")))
        assertLiveISS(english: true)
        tap("museum.return")
        tap("museum.passport")
        XCTAssertTrue(app.staticTexts["Kai"].waitForExistence(timeout: 8))
        XCTAssertTrue(app.staticTexts["passport.count"].wait(for: \.label, toEqual: "1 discovery", timeout: 8))
        tap("passport.close")
        tap("profiles")
        let luz = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Luz'")).firstMatch
        XCTAssertTrue(luz.waitForExistence(timeout: 8))
        luz.tap()
        tap("Done")
        tap("museum.passport")
        XCTAssertTrue(app.staticTexts["passport.count"].wait(for: \.label, toEqual: "0 discoveries", timeout: 8))
    }

    func testEditedExplorerKeepsNicknameAndAvatarAfterRelaunch() {
        app.launchEnvironment["WHYMU_UI_TEST_STORE"] = UUID().uuidString
        app.launch()

        tap("language")
        tap("profiles")
        tap("Add explorer")
        let nickname = app.textFields["Your nickname"]
        XCTAssertTrue(nickname.waitForExistence(timeout: 5))
        nickname.tap()
        nickname.typeText("Mei\n")

        tap("Edit Mei")
        tap("Moon")
        XCTAssertTrue(app.buttons["Moon"].isSelected)
        nickname.tap()
        let delete = XCUIKeyboardKey.delete.rawValue
        nickname.typeText(String(repeating: delete, count: "Mei".count))
        let save = app.buttons["Save"]
        XCTAssertTrue(save.wait(for: \.isEnabled, toEqual: false, timeout: 5))
        nickname.typeText("Luna7")
        XCTAssertEqual(nickname.value as? String, "Luna7")
        XCTAssertTrue(save.wait(for: \.isEnabled, toEqual: true, timeout: 5))
        save.tap()
        XCTAssertTrue(app.buttons["Edit Luna7"].waitForExistence(timeout: 5))
        XCTAssertFalse(app.buttons["Edit Mei"].exists)

        app.terminate()
        app.launch()
        let profiles = app.buttons["profiles"]
        XCTAssertTrue(profiles.waitForExistence(timeout: 8))
        XCTAssertEqual(profiles.value as? String, "Luna7")
        profiles.tap()
        tap("Edit Luna7")
        XCTAssertEqual(nickname.value as? String, "Luna7")
        XCTAssertTrue(app.buttons["Moon"].isSelected)
    }

    func testCancelExplorerDraftWithLargestAccessibilityText() {
        app.launchArguments += ["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityXXXL"]
        app.launch()

        tap("profiles")
        tap("Añadir explorador")
        let nickname = app.textFields["Tu apodo"]
        XCTAssertTrue(nickname.waitForExistence(timeout: 5))
        nickname.tap()
        nickname.typeText("Luna7")
        XCTAssertEqual(nickname.value as? String, "Luna7")
        let save = app.buttons["Guardar"]
        XCTAssertTrue(save.isHittable && save.isEnabled)
        let cancel = app.buttons["Cancelar"]
        XCTAssertTrue(cancel.isHittable)
        capture("Explorer editor with the largest text size")
        cancel.tap()

        XCTAssertTrue(app.staticTexts["Tripulación"].waitForExistence(timeout: 5))
        XCTAssertFalse(app.buttons["Editar a Luna7"].exists)
    }

    func testGuideCanFoldManuallyAndBeHidden() throws {
        app.launch()
        tap("museum.guide")
        let slider = app.sliders["museum.guide.fold"]
        XCTAssertTrue(slider.waitForExistence(timeout: 8))
        let bird = try guidePixels("Pliegue folded", slider: slider)
        tap("museum.guide.sheet")
        XCTAssertEqual((slider.value as? String)?.filter(\.isNumber), "100")
        let paper = try guidePixels("Pliegue paper", slider: slider)
        let change = zip(bird, paper).reduce(0) { $0 + abs(Int($1.0) - Int($1.1)) }
        XCTAssertGreaterThan(change, 3 * bird.count, "The model should unfold when the slider changes")
        tap("museum.guide.bird")
        XCTAssertEqual((slider.value as? String)?.filter(\.isNumber), "0")
        tap("museum.guide.done")
        tap("museum.guide.toggle")
        XCTAssertFalse(app.buttons["museum.guide"].exists)
        tap("museum.orbita")
        tap("museum.return")
        XCTAssertFalse(app.buttons["museum.guide"].exists)
    }

    func testLargeTextKeepsBothDoorsAndLanguageAvailable() {
        app.launchArguments += ["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityXXXL"]
        app.launch()
        tap("language")
        tap("museum.orbita")
        tap("museum.return")
        tap("museum.anatomy")
        tap("museum.return")
        XCTAssertTrue(app.buttons["museum.anatomy"].wait(for: \.label, toEqual: "Anatomy", timeout: 8))
        capture("Museum accessibility text")
    }

    func testHardwareKeysReturnToLobbyFromBothRooms() throws {
        try XCTSkipUnless(
            ProcessInfo.processInfo.environment["WHYMU_TEST_HARDWARE_KEYS"] == "1",
            "Enable WHYMU_TEST_HARDWARE_KEYS on a simulator runner with hardware keyboard input.")
        app.launch()
        let shortcuts: [(key: String, modifiers: XCUIElement.KeyModifierFlags)] = [
            (XCUIKeyboardKey.escape.rawValue, []),
            ("[", .command)
        ]
        for shortcut in shortcuts {
            tap("museum.orbita")
            XCTAssertTrue(app.buttons["objects"].waitForExistence(timeout: 8))
            app.typeKey(shortcut.key, modifierFlags: shortcut.modifiers)
            XCTAssertTrue(app.buttons["museum.orbita"].waitForExistence(timeout: 8))
            tap("museum.anatomy")
            XCTAssertTrue(app.buttons["anatomy.arm.open"].waitForExistence(timeout: 8))
            app.typeKey(shortcut.key, modifierFlags: shortcut.modifiers)
            XCTAssertTrue(app.buttons["museum.anatomy"].waitForExistence(timeout: 8))
        }
    }

    private func assertLiveISS(english: Bool = false) {
        let station = app.buttons[english ? "See station" : "Ver estación"]
        XCTAssertTrue(station.wait(for: \.isHittable, toEqual: true, timeout: 12))
        XCTAssertTrue(app.buttons["clock.pause"].wait(for: \.label, toEqual: english ? "Pause" : "Pausar", timeout: 8))
    }

    private func addExplorer(_ name: String) {
        tap("Añadir explorador")
        let nickname = app.textFields.firstMatch
        XCTAssertTrue(nickname.waitForExistence(timeout: 8))
        nickname.tap()
        nickname.typeText(name + "\n")
        XCTAssertTrue(app.staticTexts[name].firstMatch.waitForExistence(timeout: 8))
    }

    private func tap(_ id: String) {
        let element = app.descendants(matching: .any)[id].firstMatch
        XCTAssertTrue(element.waitForExistence(timeout: 10), id)
        if !element.isHittable {
            let scroll = app.scrollViews.firstMatch
            if scroll.exists {
                for _ in 0..<4 where !element.isHittable {
                    if element.frame.midY < scroll.frame.midY { scroll.swipeDown() } else { scroll.swipeUp() }
                }
            }
        }
        XCTAssertTrue(element.isHittable, id)
        element.tap()
    }

    private func guidePixels(_ name: String, slider: XCUIElement) throws -> [UInt8] {
        // Compare the model between the header and the slider, excluding both controls.
        let top = app.buttons["museum.guide.done"].frame.maxY
        let center = CGPoint(x: slider.frame.midX, y: (top + slider.frame.minY) / 2)
        let area = CGRect(x: center.x - 75, y: center.y - 75, width: 150, height: 150)
        let image = capture(name).image
        let crop = try XCTUnwrap(image.cgImage?.cropping(to: area.applying(
            CGAffineTransform(scaleX: image.scale, y: image.scale))))
        var pixels = [UInt8](repeating: 0, count: 32 * 32)
        try pixels.withUnsafeMutableBytes { bytes in
            let context = try XCTUnwrap(CGContext(data: bytes.baseAddress, width: 32, height: 32,
                bitsPerComponent: 8, bytesPerRow: 32, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: 0))
            context.draw(crop, in: CGRect(x: 0, y: 0, width: 32, height: 32))
        }
        return pixels
    }

    @discardableResult private func capture(_ name: String) -> XCUIScreenshot {
        let screenshot = XCUIScreen.main.screenshot()
        let image = XCTAttachment(screenshot: screenshot)
        image.name = name
        image.lifetime = .keepAlways
        add(image)
        return screenshot
    }
}
