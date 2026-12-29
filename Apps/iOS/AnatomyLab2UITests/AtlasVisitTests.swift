import XCTest

@MainActor
final class AtlasVisitTests: XCTestCase {
    private let app = XCUIApplication()
    private var scene: XCUIElement { app.descendants(matching: .any)["lab.scene"].firstMatch }
    private var selection: XCUIElement { app.staticTexts["lab.selection"] }

    override func setUp() async throws {
        continueAfterFailure = false
    }

    override func tearDown() async throws {
        app.terminate()
        XCUIDevice.shared.orientation = .portrait
    }

    func testLandscapeTouchRotationZoomAndVisibleLayers() throws {
        launch(orientation: .landscapeLeft, english: false)
        XCTAssertGreaterThan(app.windows.firstMatch.frame.width, app.windows.firstMatch.frame.height)
        let overview = try captureScene("ES · Vista general")
        XCTAssertFalse(selection.exists)
        let sternum = scene.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.28))
        let sternumRegion = CGRect(x: 0.48, y: 0.25, width: 0.04, height: 0.06)
        let normalSternum = try captureScene("ES · Esternón antes de elegir", region: sternumRegion)
        sternum.tap()
        assertSelected("Esternón")
        let selectedSternum = try captureScene("ES · Esternón elegido", region: sternumRegion)
        XCTAssertGreaterThan(meanDifference(normalSternum, selectedSternum), 2)
        sternum.tap()
        XCTAssertFalse(selection.exists)
        let restoredSternum = try captureScene("ES · Esternón tras quitar la selección", region: sternumRegion)
        XCTAssertLessThan(meanDifference(normalSternum, restoredSternum), 1)

        scene.coordinate(withNormalizedOffset: CGVector(dx: 0.35, dy: 0.52))
            .press(forDuration: 0.08, thenDragTo: scene.coordinate(withNormalizedOffset: CGVector(dx: 0.68, dy: 0.57)))
        XCTAssertFalse(selection.exists)
        let turned = try captureScene("ES · Girado con un dedo")
        XCTAssertGreaterThan(meanDifference(overview, turned), 1.5)

        scene.pinch(withScale: 1.35, velocity: 1)
        XCTAssertFalse(selection.exists)
        let zoomed = try captureScene("ES · Acercado con pellizco")
        XCTAssertGreaterThan(meanDifference(turned, zoomed), 1.5)

        tap("lab.right")
        let turnedByButton = try captureScene("ES · Girado con botón")
        XCTAssertGreaterThan(meanDifference(zoomed, turnedByButton), 1.5)
        tap("lab.left")
        tap("lab.zoomIn")
        let zoomedByButton = try captureScene("ES · Acercado con botón")
        XCTAssertGreaterThan(meanDifference(zoomed, zoomedByButton), 1.5)
        tap("lab.zoomOut")
        tap("lab.reset")

        tap("lab.layer.Muscles")
        tap("lab.layer.Vessels")
        let allLayers = try captureScene("ES · Las cuatro capas")
        XCTAssertGreaterThan(meanDifference(overview, allLayers), 1.5)

        for layer in ["Bones", "Muscles", "Organs", "Vessels"] {
            tap("lab.layer.\(layer)")
        }
        let noLayers = try captureScene("ES · Capas ocultas")
        XCTAssertGreaterThan(meanDifference(overview, noLayers), 1.5)
        scene.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        XCTAssertFalse(selection.exists)

        tap("lab.reset")
        let reset = try captureScene("ES · Vista restablecida")
        XCTAssertLessThan(meanDifference(overview, reset), 1)
    }

    func testPortraitPartListIsolationHeartAndCreditsInBothLanguages() throws {
        launch(orientation: .portrait, english: false)
        XCTAssertLessThan(app.windows.firstMatch.frame.width, app.windows.firstMatch.frame.height)
        XCTAssertEqual(app.buttons["lab.heart"].label, "Acercar el pecho")

        tap("lab.layer.Bones")
        tap("lab.parts")
        let heartPart = app.buttons["lab.part.heart"]
        XCTAssertTrue(heartPart.waitForExistence(timeout: 8))
        heartPart.tap()
        tap("lab.layer.Bones")
        assertSelected("Corazón · paredes")
        shot("ES · Corazón desde la lista")

        tap("lab.language")
        assertSelected("Heart walls")
        tap("lab.focus")
        let focused = try captureScene("EN · Focused on the heart")
        tap("lab.isolate")
        let isolated = try captureScene("EN · Heart isolated")
        XCTAssertGreaterThan(meanDifference(focused, isolated), 1.5)

        let originalHeight = scene.frame.height
        tap("lab.expand")
        XCTAssertGreaterThan(scene.frame.height, originalHeight)
        XCTAssertFalse(app.buttons["lab.parts"].exists)
        assertSelected("Heart walls")
        XCTAssertEqual(scene.value as? String, "Isolated part")
        shot("EN · Full-screen heart")
        tap("lab.collapse")
        XCTAssertEqual(scene.frame.height, originalHeight, accuracy: 1)
        XCTAssertEqual(scene.value as? String, "Isolated part")
        tap("lab.fullBody")
        tap("lab.layer.Organs")
        XCTAssertFalse(selection.exists)
        tap("lab.parts")
        XCTAssertFalse(heartPart.exists)
        tap("lab.done")

        tap("lab.reset")
        tap("lab.heart")
        XCTAssertEqual(app.buttons["lab.heart"].label, "Reveal the heart")
        let chest = try captureScene("EN · Chest with ribs")
        tap("lab.heart")
        assertSelected("Heart walls")
        XCTAssertEqual(app.buttons["lab.heart"].label, "Show the ribs again")
        let revealed = try captureScene("EN · Heart revealed")
        XCTAssertGreaterThan(meanDifference(chest, revealed), 1.5)
        let heartOnStage = scene.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
        heartOnStage.tap()
        XCTAssertFalse(selection.exists)
        let deselected = try captureScene("EN · Heart without selection")
        XCTAssertGreaterThan(meanDifference(revealed, deselected), 1.5)
        heartOnStage.tap()
        assertSelected("Heart walls")
        let reselected = try captureScene("EN · Heart selected by touch")
        XCTAssertLessThan(meanDifference(revealed, reselected), 1)
        tap("lab.heart")
        XCTAssertEqual(app.buttons["lab.heart"].label, "Reveal the heart")
        let restored = try captureScene("EN · Ribs restored")
        XCTAssertLessThan(meanDifference(chest, restored), 1)
        tap("lab.stopHeart")

        tap("lab.info")
        XCTAssertTrue(app.staticTexts.containing(NSPredicate(format: "label CONTAINS[c] %@", "BodyParts3D"))
            .firstMatch.waitForExistence(timeout: 8))
        shot("EN · Credits")
        tap("lab.done")
        tap("lab.language")
        XCTAssertEqual(app.buttons["lab.heart"].label, "Acercar el pecho")
    }

    private func launch(orientation: UIDeviceOrientation, english: Bool) {
        XCUIDevice.shared.orientation = orientation
        app.launch()
        XCTAssertTrue(scene.waitForExistence(timeout: 20))
        let heart = app.buttons["lab.heart"]
        XCTAssertTrue(heart.waitForExistence(timeout: 8))
        let initialLabel = english ? "Look at the chest" : "Acercar el pecho"
        if heart.label != initialLabel { tap("lab.language") }
        XCTAssertEqual(heart.label, initialLabel)
    }

    private func tap(_ id: String) {
        let button = app.buttons[id]
        XCTAssertTrue(button.waitForExistence(timeout: 8), id)
        let inspector = app.scrollViews.firstMatch
        for _ in 0..<3 where !button.isHittable && inspector.exists {
            if button.frame.midY < inspector.frame.midY {
                inspector.swipeDown()
            } else {
                inspector.swipeUp()
            }
        }
        XCTAssertTrue(button.isHittable, id)
        button.tap()
    }

    private func assertSelected(_ name: String) {
        XCTAssertTrue(selection.waitForExistence(timeout: 8))
        XCTAssertEqual(selection.label, name)
    }

    @discardableResult
    private func shot(_ name: String) -> XCUIScreenshot {
        let screenshot = XCUIScreen.main.screenshot()
        let attachment = XCTAttachment(screenshot: screenshot)
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
        return screenshot
    }

    private func captureScene(
        _ name: String,
        region: CGRect = CGRect(x: 0.24, y: 0.10, width: 0.52, height: 0.80)
    ) throws -> [UInt8] {
        let frame = scene.frame
        let image = shot(name).image
        let screen = app.windows.firstMatch.frame
        XCTAssertFalse(frame.isEmpty)
        XCTAssertFalse(screen.isEmpty)

        // Sample the central stage, away from the surrounding controls.
        let crop = CGRect(
            x: frame.minX + region.minX * frame.width,
            y: frame.minY + region.minY * frame.height,
            width: frame.width * region.width,
            height: frame.height * region.height
        )
        let size = 96
        let xScale = CGFloat(size) / crop.width
        let yScale = CGFloat(size) / crop.height
        let drawRect = CGRect(
            x: (screen.minX - crop.minX) * xScale,
            y: (screen.minY - crop.minY) * yScale,
            width: screen.width * xScale,
            height: screen.height * yScale
        )
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        format.opaque = true
        let sample = UIGraphicsImageRenderer(size: CGSize(width: size, height: size), format: format)
            .image { _ in image.draw(in: drawRect) }
        let cgImage = try XCTUnwrap(sample.cgImage)
        var pixels = [UInt8](repeating: 0, count: size * size * 4)
        try pixels.withUnsafeMutableBytes { bytes in
            let context = try XCTUnwrap(CGContext(
                data: bytes.baseAddress,
                width: size, height: size, bitsPerComponent: 8, bytesPerRow: size * 4,
                space: CGColorSpaceCreateDeviceRGB(),
                bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
            ))
            context.draw(cgImage, in: CGRect(x: 0, y: 0, width: size, height: size))
        }
        return pixels
    }

    private func meanDifference(_ first: [UInt8], _ second: [UInt8]) -> Double {
        var total = 0
        for offset in stride(from: 0, to: first.count, by: 4) {
            for component in offset..<(offset + 3) {
                total += abs(Int(first[component]) - Int(second[component]))
            }
        }
        return Double(total) / Double(first.count / 4 * 3)
    }
}
