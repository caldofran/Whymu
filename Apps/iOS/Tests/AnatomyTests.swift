import RealityKit
import XCTest
@testable import Whymu

final class AnatomyTests: XCTestCase {
    func testObservationNeedsTwoPosesOnTheSameViewWithBonesVisible() {
        var arm = ArmState()
        var challenge = AnatomyChallenge()
        challenge.start()
        challenge.predict(.still, arm: arm)
        arm.setFlexion(95)
        challenge.observe(arm)
        XCTAssertFalse(challenge.comparedPoses)
        XCTAssertFalse(challenge.check(.together, answer: .together))

        arm.showBones()
        challenge.observe(arm)
        arm.yaw += 1
        arm.setFlexion(60)
        challenge.observe(arm)
        XCTAssertFalse(challenge.comparedPoses)

        challenge.togglePause()
        arm.setFlexion(30)
        challenge.observe(arm)
        XCTAssertFalse(challenge.comparedPoses)
        challenge.togglePause()
        challenge.observe(arm)
        XCTAssertTrue(challenge.comparedPoses)
        XCTAssertFalse(challenge.check(.still, answer: .together))
        XCTAssertEqual(challenge.step, .retry(.still))
        challenge.retry()
        XCTAssertTrue(challenge.check(.together, answer: .together))
        XCTAssertEqual(challenge.step, .explain)
        XCTAssertFalse(challenge.check(.together, answer: .together))
    }

    func testAnatomyAssetAndHiddenLayerPickingInWhymuBundle() throws {
        XCTAssertEqual(try ArmMesh.load().count, 9)
        var arm = ArmState()
        let bones = syntheticMesh(.humerus, depth: 0)
        let muscles = syntheticMesh(.biceps, depth: 0.1)
        let surface = syntheticMesh(.skin, depth: 0.2)
        func hit() -> ArmPart? {
            ArmPicking.hit(origin: [0, 0, 1], direction: [0, 0, -1],
                           meshes: [bones, muscles, surface], state: arm)
        }
        XCTAssertEqual(hit(), .biceps)
        arm.showBones()
        XCTAssertEqual(hit(), .humerus)
        arm.toggle(.skin)
        XCTAssertEqual(hit(), .skin)
        arm.toggle(.skin)
        arm.toggle(.bones)
        XCTAssertNil(hit())
    }

    @MainActor
    func testWhymuBundleIncludesAtlasManifestAndModel() async throws {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "Atlas", withExtension: "usdz"))
        let model = try await Entity(contentsOf: url)
        let catalog = AtlasPart.all
        let heart = try XCTUnwrap(AtlasPart.byID["heart"])
        XCTAssertEqual(heart.layer, .organs)
        XCTAssertEqual(heart.title(false), "Corazón · paredes")
        XCTAssertEqual(heart.title(true), "Heart walls")

        for layer in AtlasLayer.allCases {
            let group = try XCTUnwrap(model.findEntity(named: layer.rawValue), layer.rawValue)
            let parts = catalog.filter { $0.layer == layer }
            XCTAssertFalse(parts.isEmpty, layer.rawValue)
            for part in parts {
                let entity = try XCTUnwrap(group.findEntity(named: part.id), part.id)
                XCTAssertNotNil(entity.components[ModelComponent.self], part.id)
            }
        }
    }

    func testZoomClampsInBothDirections() {
        var arm = ArmState()
        arm.zoom = 20
        XCTAssertEqual(arm.zoom, ArmState.zoomRange.upperBound)
        arm.zoom = 0.1
        XCTAssertEqual(arm.zoom, ArmState.zoomRange.lowerBound)
    }

    func testCleanDraftUsesIncomingAngleWithoutRepublishingIt() {
        var draft = AnatomyDraft(angle: 20)
        draft.atlas.toggle(.muscles)
        draft.atlas.focus("heart")
        let atlas = draft.atlas
        draft.arm.showBones()
        draft.arm.yaw = 0.8
        draft.arm.select(.radius)
        draft.challenge.start()

        draft.receiveSavedAngle(60)

        XCTAssertNil(draft.pendingAngle)
        XCTAssertEqual(draft.atlas, atlas)
        XCTAssertEqual(draft.arm.flexion, 60)
        XCTAssertEqual(draft.arm.layers, [.bones])
        XCTAssertEqual(draft.arm.yaw, 0.8)
        XCTAssertEqual(draft.arm.selected, .radius)
        XCTAssertEqual(draft.challenge.step, .predict)
    }

    func testIncomingAngleCannotReplacePendingLocalEdit() {
        var draft = AnatomyDraft(angle: 20)
        draft.arm.setFlexion(70)
        draft.receiveSavedAngle(40)
        XCTAssertEqual(draft.arm.flexion, 70)
        XCTAssertEqual(draft.pendingAngle, 70)

        draft.acknowledgeSavedAngle()
        draft.receiveSavedAngle(50)
        XCTAssertEqual(draft.arm.flexion, 50)
        XCTAssertNil(draft.pendingAngle)
    }

    func testRemoteAngleIsNotAChallengeObservation() {
        var draft = AnatomyDraft()
        draft.arm.showBones()
        draft.challenge.start()
        draft.challenge.predict(.together, arm: draft.arm)

        draft.receiveSavedAngle(60)
        var arm = draft.arm
        draft.inspect(arm)
        XCTAssertFalse(draft.challenge.comparedPoses)
        arm.setFlexion(0)
        draft.inspect(arm)
        XCTAssertTrue(draft.challenge.comparedPoses)
    }

    func testModelObservationFollowsLanguagePoseAndVisibility() {
        let anatomy = Catalog.shared.anatomy
        var arm = ArmState()
        XCTAssertEqual(anatomy.describe(arm, english: false), anatomy.es.modelObservation.start)
        arm.setFlexion(60)
        XCTAssertTrue(anatomy.describe(arm, english: true).contains("60°"))
        arm.toggle(.bones)
        XCTAssertEqual(anatomy.describe(arm, english: true), anatomy.en.modelObservation.hidden)
        arm.toggle(.skin)
        XCTAssertEqual(anatomy.describe(arm, english: false), anatomy.es.modelObservation.surface)
    }

    private func syntheticMesh(_ part: ArmPart, depth: Float) -> ArmMesh {
        ArmMesh(id: part.rawValue, part: part, positions: [[-1, -1, depth], [1, -1, depth], [0, 1, depth]],
                indices: [0, 1, 2])
    }
}
