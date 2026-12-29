import RealityKit
import XCTest
@testable import AnatomyLab2

final class AtlasTests: XCTestCase {
    @MainActor
    func testBundleContainsTheCatalogGeometryUnderItsLayers() async throws {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "Atlas", withExtension: "usdz"))
        let atlas = try await Entity(contentsOf: url)
        let catalog = AtlasPart.all

        XCTAssertEqual(catalog.count, 37)
        XCTAssertEqual(Set(catalog.map(\.id)).count, catalog.count)
        XCTAssertEqual(modelNames(in: atlas), catalog.map(\.id).sorted())

        for layer in AtlasLayer.allCases {
            let group = try XCTUnwrap(atlas.findEntity(named: layer.rawValue), layer.rawValue)
            let names = catalog.filter { $0.layer == layer }.map(\.id).sorted()
            XCTAssertFalse(names.isEmpty)
            XCTAssertEqual(modelNames(in: group), names, layer.rawValue)
        }

        for part in catalog {
            XCTAssertFalse(part.title(false).isEmpty, part.id)
            XCTAssertFalse(part.title(true).isEmpty, part.id)
        }
    }

    func testLayersClearHiddenSelectionsAndPreserveOverviewCamera() {
        var state = AtlasState()
        XCTAssertEqual(state.layers, [.bones, .organs])
        XCTAssertTrue(state.isVisible("heart"))

        state.select("heart")
        XCTAssertEqual(state.selected?.id, "heart")
        state.select("heart")
        XCTAssertNil(state.selected)

        state.yaw = 0.6
        state.pitch = -0.3
        state.zoom = 1.8
        state.select("heart")
        state.toggle(.organs)
        XCTAssertNil(state.selected)
        XCTAssertFalse(state.isVisible("heart"))
        XCTAssertFalse(state.parts.contains { $0.id == "heart" })
        state.select("heart")
        XCTAssertNil(state.selected)

        state.toggle(.bones)
        XCTAssertTrue(state.layers.isEmpty)
        XCTAssertTrue(state.parts.isEmpty)
        state.toggle(.muscles)
        XCTAssertFalse(state.parts.isEmpty)
        XCTAssertTrue(state.parts.allSatisfy { $0.layer == .muscles })
        XCTAssertEqual(state.yaw, 0.6, accuracy: 0.001)
        XCTAssertEqual(state.pitch, -0.3, accuracy: 0.001)
        XCTAssertEqual(state.zoom, 1.8, accuracy: 0.001)
    }

    func testFocusIsolationAndResetRecoverTheFullSet() {
        var state = AtlasState()
        state.focus("heart")
        XCTAssertEqual(state.selected?.id, "heart")
        XCTAssertEqual(state.focusID, "heart")
        XCTAssertTrue(state.isVisible("ribs"))

        state.toggleIsolation()
        XCTAssertTrue(state.isolated)
        XCTAssertTrue(state.isVisible("heart"))
        XCTAssertFalse(state.isVisible("ribs"))
        state.toggleIsolation()
        XCTAssertFalse(state.isolated)
        XCTAssertTrue(state.isVisible("ribs"))

        state.toggle(.organs)
        XCTAssertNil(state.selectedID)
        XCTAssertNil(state.focusID)
        XCTAssertFalse(state.isVisible("heart"))

        state.toggle(.vessels)
        state.yaw = 0.8
        state.pitch = 0.5
        state.zoom = 2
        state.reset()
        XCTAssertEqual(state.layers, [.bones, .organs])
        XCTAssertEqual(state.yaw, 0)
        XCTAssertEqual(state.pitch, 0)
        XCTAssertEqual(state.zoom, 1)
        XCTAssertNil(state.selectedID)
        XCTAssertNil(state.focusID)
        XCTAssertFalse(state.isolated)
        XCTAssertEqual(state.heartStep, 0)
    }

    func testPinchKeepsAnOffCenterPointAnchored() {
        var state = AtlasState()
        let point: SIMD2<Float> = [0.1, 0.3]
        state.magnify(by: 2, around: point)
        XCTAssertEqual(state.zoom, 2)
        XCTAssertEqual(state.pan.x, -0.1, accuracy: 0.001)
        XCTAssertEqual(state.pan.y, -0.3, accuracy: 0.001)

        state.magnify(by: 0.5, around: point)
        XCTAssertEqual(state.zoom, 1)
        XCTAssertEqual(state.pan, .zero)
    }

    func testHeartComparisonKeepsItsViewpointAndRestoresExploration() {
        var state = AtlasState()
        state.toggle(.muscles)
        state.toggle(.vessels)
        state.focus("ribs")
        state.toggleIsolation()
        state.yaw = 0.7
        state.pitch = 0.2
        state.zoom = 1.5
        state.pan = [0.1, -0.15]

        state.advanceHeart()
        XCTAssertEqual(state.heartStep, 1)
        XCTAssertTrue(state.isVisible("ribs"))
        XCTAssertTrue(state.isVisible("heart"))
        XCTAssertEqual(state.focusID, "heart")
        XCTAssertFalse(state.isolated)
        XCTAssertNil(state.selected)
        let chest = state

        state.advanceHeart()
        XCTAssertEqual(state.heartStep, 2)
        XCTAssertFalse(state.isVisible("ribs"))
        XCTAssertTrue(state.isVisible("heart"))
        XCTAssertEqual(state.selected?.id, "heart")
        XCTAssertEqual(state.focusID, chest.focusID)
        XCTAssertEqual(state.yaw, chest.yaw)
        XCTAssertEqual(state.pitch, chest.pitch)
        XCTAssertEqual(state.zoom, chest.zoom)

        state.advanceHeart()
        XCTAssertEqual(state.heartStep, 1)
        XCTAssertTrue(state.isVisible("ribs"))
        XCTAssertNil(state.selected)

        state.stopHeart()
        XCTAssertEqual(state.heartStep, 0)
        XCTAssertEqual(state.layers, Set(AtlasLayer.allCases))
        XCTAssertEqual(state.selected?.id, "ribs")
        XCTAssertEqual(state.focusID, "ribs")
        XCTAssertTrue(state.isolated)
        XCTAssertEqual(state.yaw, 0.7, accuracy: 0.001)
        XCTAssertEqual(state.pitch, 0.2, accuracy: 0.001)
        XCTAssertEqual(state.zoom, 1.5, accuracy: 0.001)
        XCTAssertEqual(state.pan, SIMD2(0.1, -0.15))
    }

    @MainActor
    private func modelNames(in entity: Entity) -> [String] {
        let own = entity.components[ModelComponent.self] == nil ? [] : [entity.name]
        return (own + entity.children.flatMap { modelNames(in: $0) }).sorted()
    }
}
