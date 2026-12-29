import XCTest
@testable import AnatomyLab

final class ArmTests: XCTestCase {
    func testPauseAndResumeKeepDirectionAcrossLayerChanges() {
        var state = ArmState()
        state.togglePlayback()
        state.advance(seconds: 2)
        XCTAssertEqual(state.flexion, 50)
        state.advance(seconds: 2)
        XCTAssertEqual(state.flexion, 100)
        state.advance(seconds: 1)
        XCTAssertEqual(state.flexion, 75)
        state.toggle(.skin)
        XCTAssertFalse(state.isPlaying)
        state.advance(seconds: 3)
        XCTAssertEqual(state.flexion, 75)
        state.slow = true
        state.togglePlayback()
        state.advance(seconds: 2)
        XCTAssertEqual(state.flexion, 50)
        state.advance(seconds: 4)
        XCTAssertEqual(state.flexion, 0)
        XCTAssertFalse(state.isPlaying)
    }

    func testManualPoseInterruptsPlaybackAndClamps() {
        var state = ArmState()
        state.togglePlayback()
        state.setFlexion(500)
        XCTAssertEqual(state.flexion, 100)
        XCTAssertFalse(state.isPlaying)
        state.setFlexion(-1)
        XCTAssertEqual(state.flexion, 0)
        state.setFlexion(45)
        state.toggle(.muscles)
        state.select(.radius)
        XCTAssertEqual(state.flexion, 45)
        XCTAssertEqual(ArmState().flexion, 0)
    }

    func testReducedMotionAdvancesOnlyOnRequest() {
        var state = ArmState()
        for expected: Float in [25, 50, 75, 100, 75, 50, 25, 0, 25] {
            state.nextStillPose()
            state.advance(seconds: 5)
            XCTAssertEqual(state.flexion, expected)
            XCTAssertFalse(state.isPlaying)
        }
    }

    func testEdgeOnDragDoesNotSwitchModesMidGesture() throws {
        let drag = try XCTUnwrap(ForearmDrag(
            hit: .init(part: .radius, point: [0, -0.24, 0]),
            flexion: 10, direction: [0, 0, -1]))
        let moved = drag.angle(origin: [0, 0, 1], direction: [1, 0, 0], rise: 0.2)
        XCTAssertEqual(moved, 50)
    }

    func testBundleContainsTheReviewedSet() throws {
        let meshes = try ArmMesh.load()
        XCTAssertEqual(Set(meshes.map(\.id)), Set(ArmPart.allCases.flatMap(\.meshIDs)))
        XCTAssertEqual(meshes.filter { $0.part == .biceps }.count, 2)
        XCTAssertEqual(meshes.filter { $0.part == .triceps }.count, 3)
        XCTAssertEqual(meshes.reduce(0) { $0 + $1.indices.count / 3 }, 19_470)
    }

    func testHiddenLayerDoesNotInterceptRay() {
        func triangle(_ part: ArmPart, at z: Float) -> ArmMesh {
            ArmMesh(id: part.meshIDs[0], part: part, positions: [[0, 0, z], [1, 0, z], [0, 1, z]], indices: [0, 1, 2])
        }
        let meshes = [triangle(.humerus, at: 1), triangle(.skin, at: 3), triangle(.biceps, at: 2)]
        var state = ArmState()
        func pick() -> ArmPart? {
            ArmPicking.hit(origin: [0.2, 0.2, 4], direction: [0, 0, -1], meshes: meshes, state: state)
        }
        XCTAssertEqual(pick(), .biceps)
        state.toggle(.skin)
        XCTAssertEqual(pick(), .skin)
        state.toggle(.skin)
        state.toggle(.muscles)
        XCTAssertEqual(pick(), .humerus)
        state.toggle(.bones)
        XCTAssertNil(pick())
    }

    func testVisibilityAndViewpoint() {
        var state = ArmState()
        state.yaw = 2
        state.pitch = -10
        state.zoom = 10
        state.select(.biceps)
        state.toggle(.bones)
        XCTAssertEqual(state.selected, .biceps)
        state.toggle(.skin)
        XCTAssertNil(state.selected)
        state.select(.biceps)
        XCTAssertNil(state.selected)
        state.select(.skin)
        XCTAssertEqual(state.selected, .skin)
        state.toggle(.skin)
        XCTAssertNil(state.selected)
        XCTAssertEqual(state.layers, [.muscles])
        XCTAssertEqual(state.yaw, 2)
        XCTAssertEqual(state.pitch, -1.2)
        XCTAssertEqual(state.zoom, 3.5)
    }
}
