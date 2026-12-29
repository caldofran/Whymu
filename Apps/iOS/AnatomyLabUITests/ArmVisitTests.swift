import XCTest

final class ArmVisitTests: XCTestCase {
    @MainActor
    func testExploreArm() {
        continueAfterFailure = false
        let app = XCUIApplication()
        let device = XCUIDevice.shared
        let tablet = UIDevice.current.userInterfaceIdiom == .pad
        device.orientation = tablet ? .landscapeLeft : .portrait
        defer { device.orientation = .portrait }
        app.launch()
        let selection = app.staticTexts["selection"]
        func tap(_ id: String) {
            let item = app.buttons[id]
            XCTAssertTrue(item.waitForExistence(timeout: 8), id)
            if !item.isHittable { item.scrollToVisible(in: app) }
            item.tap()
        }
        func shot(_ name: String) {
            let attachment = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
            attachment.name = name
            attachment.lifetime = .keepAlways
            add(attachment)
        }
        XCTAssertTrue(app.buttons["layer.skin"].waitForExistence(timeout: 12))
        let scene = app.descendants(matching: .any)["scene"]
        XCTAssertTrue(scene.waitForExistence(timeout: 5))
        shot("Arm")
        // Same ray through the upper arm, first with muscles and then bones alone.
        let upperArm = scene.point(x: 0.008, y: -0.14)
        upperArm.tap()
        XCTAssertTrue(selection.waitForExistence(timeout: 5))
        XCTAssertEqual(selection.label, "Bíceps")
        tap("layer.muscles")
        XCTAssertFalse(selection.exists)
        upperArm.tap()
        XCTAssertEqual(selection.label, "Húmero")
        shot("Bones")
        tap("reset")
        scene.swipeLeft()
        XCTAssertFalse(selection.exists)
        scene.pinch(withScale: 1.25, velocity: 1)
        XCTAssertFalse(selection.exists)
        tap("view.up")
        tap("view.down")
        tap("view.out")
        tap("reset")
        tap("layer.bones")
        XCTAssertFalse(app.buttons["part.ulna"].exists)
        shot("Muscles")
        tap("layer.bones")
        tap("view.right")
        tap("view.in")
        tap("part.biceps")
        XCTAssertEqual(selection.label, "Bíceps")
        tap("language")
        XCTAssertEqual(selection.label, "Biceps")
        shot("Selected")
        tap("layer.muscles")
        XCTAssertFalse(selection.exists)
        XCTAssertFalse(app.buttons["part.biceps"].exists)
        tap("part.radius")
        XCTAssertEqual(selection.label, "Radius")
        tap("layer.skin")
        XCTAssertFalse(selection.exists)
        XCTAssertFalse(app.buttons["part.radius"].exists)
        tap("reset")
        XCTAssertTrue(app.buttons["part.radius"].exists)
        XCTAssertTrue(app.buttons["part.biceps"].exists)
        XCTAssertEqual(app.buttons["language"].label, "Switch to Spanish")
        shot("Reset")
        tap("layer.skin")
        shot("Surface")
        scene.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        XCTAssertTrue(selection.waitForExistence(timeout: 5))
        XCTAssertEqual(selection.label, "Illustrative surface")
        shot("Envelope")
        app.terminate()
        device.orientation = .portrait
        app.launch()
        XCTAssertTrue(app.buttons["part.biceps"].waitForExistence(timeout: 10))
        XCTAssertFalse(selection.exists)
        XCTAssertFalse(app.buttons["part.skin"].exists)
        shot("Reload")
    }

    @MainActor
    func testElbowDemo() {
        continueAfterFailure = false
        let device = XCUIDevice.shared
        device.orientation = UIDevice.current.userInterfaceIdiom == .pad ? .landscapeLeft : .portrait
        defer { device.orientation = .portrait }
        let app = XCUIApplication()
        app.launch()
        let scene = app.descendants(matching: .any)["scene"]
        XCTAssertTrue(scene.waitForExistence(timeout: 12))
        let angle = app.staticTexts["motion.angle"]
        func tap(_ id: String) {
            let button = app.buttons[id]
            if !button.isHittable { button.scrollToVisible(in: app) }
            button.tap()
        }
        func shot(_ name: String) {
            let item = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
            item.name = name
            item.lifetime = .keepAlways
            add(item)
        }
        XCTAssertEqual(angle.label, "0°")
        scene.point(x: 0.03, y: 0.35).press(forDuration: 0.15, thenDragTo: scene.point(x: 0.28, y: 0.14))
        XCTAssertNotEqual(angle.label, "0°")
        shot("Direct")
        tap("reset")
        tap("motion.more")
        XCTAssertEqual(angle.label, "10°")
        tap("motion.less")
        XCTAssertEqual(angle.label, "0°")
        let slider = app.sliders["motion.slider"]
        func dragThumb(from fraction: CGFloat, to target: CGFloat) {
            let width = slider.frame.width
            let inset: CGFloat = 12
            let start = slider.coordinate(withNormalizedOffset: CGVector(
                dx: (inset + fraction * (width - 2 * inset)) / width, dy: 0.5))
            let end = slider.coordinate(withNormalizedOffset: CGVector(dx: target, dy: 0.5))
                .withOffset(CGVector(dx: target == 1 ? 6 : 0, dy: 0))
            start.press(forDuration: 0.1, thenDragTo: end, withVelocity: .slow, thenHoldForDuration: 0.15)
        }
        // Move the real thumb because the slider exposes angles to VoiceOver, not percentages.
        dragThumb(from: 0, to: 0.5)
        let midpoint = angle.label
        shot("Half")
        let midpointDegrees = Int(midpoint.dropLast())
        XCTAssertTrue((45...55).contains(midpointDegrees ?? -1),
                      "Expected 45° to 55° after dragging to center. Saw \(midpoint). Slider value: \(String(describing: slider.value)).")
        tap("layer.skin")
        tap("language")
        XCTAssertEqual(angle.label, midpoint)
        shot("HalfSurface")
        tap("layer.skin")
        tap("layer.muscles")
        tap("view.left")
        XCTAssertEqual(angle.label, midpoint)
        shot("HalfBones")
        dragThumb(from: CGFloat(midpointDegrees ?? 50) / 100, to: 1)
        XCTAssertEqual(angle.label, "100°")
        shot("FlexedBones")
        tap("layer.muscles")
        tap("view.right")
        shot("Flexed")
        tap("view.right")
        shot("FlexedOtherSide")
        tap("motion.slow")
        tap("motion.play")
        XCTAssertEqual(app.buttons["motion.play"].label, "Pause")
        tap("motion.play")
        let paused = angle.label
        XCTAssertNotEqual(paused, "100°")
        tap("layer.skin")
        XCTAssertEqual(angle.label, paused)
        tap("reset")
        XCTAssertEqual(angle.label, "0°")
    }

    @MainActor
    func testFullCycle() {
        let device = XCUIDevice.shared
        if UIDevice.current.userInterfaceIdiom == .pad { device.orientation = .landscapeLeft }
        defer { device.orientation = .portrait }
        let app = XCUIApplication()
        app.launch()
        let play = app.buttons["motion.play"]
        XCTAssertTrue(play.waitForExistence(timeout: 12))
        let angle = app.staticTexts["motion.angle"]
        XCTAssertEqual(angle.label, "0°")
        play.tap()
        XCTAssertEqual(play.label, "Pausa")
        let bent = XCTNSPredicateExpectation(predicate: NSPredicate(format: "label != '0°'"), object: angle)
        XCTAssertEqual(XCTWaiter.wait(for: [bent], timeout: 5), .completed)
        XCTAssertTrue(play.wait(for: \.label, toEqual: "Reproducir", timeout: 22))
        XCTAssertEqual(angle.label, "0°")
    }

    @MainActor
    func testReducedMotion() {
        let app = XCUIApplication()
        app.launchArguments = ["-ArmReduceMotion"]
        app.launch()
        let next = app.buttons["motion.next"]
        XCTAssertTrue(next.waitForExistence(timeout: 12))
        XCTAssertFalse(app.buttons["motion.play"].exists)
        for value in [25, 50, 75, 100, 75] {
            next.tap()
            XCTAssertEqual(app.staticTexts["motion.angle"].label, "\(value)°")
        }
        app.buttons["language"].tap()
        XCTAssertEqual(app.staticTexts["motion.angle"].label, "75°")
    }
}

private extension XCUIElement {
    func point(x: CGFloat, y: CGFloat) -> XCUICoordinate {
        let extent = min(frame.width, frame.height)
        return coordinate(withNormalizedOffset: CGVector(dx: 0.5 + x * extent / frame.width,
                                                         dy: 0.5 + y * extent / frame.height))
    }

    func scrollToVisible(in app: XCUIApplication) {
        let scroll = app.scrollViews.firstMatch
        if frame.midY < scroll.frame.midY { scroll.swipeDown() }
        else { scroll.swipeUp() }
    }
}
