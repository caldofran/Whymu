import XCTest
import simd
@testable import AnatomyLab

final class ElbowPoseTests: XCTestCase {
    func testRestPoseAndLimits() throws {
        let meshes = try ArmMesh.load()
        let pose = ElbowPose(meshes: meshes)
        let source = meshes.map(\.positions)
        for value: Float in [0, -20, .nan] {
            XCTAssertEqual(pose.posed(at: value).map(\.positions), source)
        }
        let end = pose.posed(at: 100).map(\.positions)
        XCTAssertNotEqual(end, source)
        XCTAssertEqual(pose.posed(at: 120).map(\.positions), end)
        XCTAssertEqual(pose.posed(at: 0).map(\.positions), source)
    }

    func testForearmMaintainsRegistrationAcrossLayers() throws {
        let meshes = try ArmMesh.load()
        let pose = ElbowPose(meshes: meshes)
        let pivot = ElbowPose.pivot
        let axis = ElbowPose.axis
        XCTAssertEqual(simd_length(axis), 1, accuracy: 1e-6)
        for degrees: Float in [25, 50, 75, 100] {
            let result = pose.posed(at: degrees)
            XCTAssertEqual(result.map(\.id), meshes.map(\.id))
            for (original, bent) in zip(meshes, result) {
                XCTAssertEqual(original.indices, bent.indices)
                XCTAssertEqual(original.positions.count, bent.positions.count)
                XCTAssertTrue(bent.positions.allSatisfy { simd_length_squared($0).isFinite })
                switch original.part {
                case .humerus:
                    XCTAssertEqual(original.positions, bent.positions)
                case .radius, .ulna:
                    // A fixed hinge preserves both the distance along its axis
                    // and the radius swept by each point on the moving bone.
                    let error = zip(original.positions, bent.positions).reduce(Float.zero) { maximum, pair in
                        let before = pair.0 - pivot
                        let after = pair.1 - pivot
                        return max(maximum, abs(simd_dot(after - before, axis)),
                                   abs(simd_length(after) - simd_length(before)))
                    }
                    XCTAssertLessThan(error, 1e-6)
                    let wrist = try XCTUnwrap(original.positions.indices.min {
                        original.positions[$0].y < original.positions[$1].y
                    })
                    let before = simd_cross(axis, original.positions[wrist] - pivot)
                    let after = simd_cross(axis, bent.positions[wrist] - pivot)
                    let radians = atan2(simd_dot(axis, simd_cross(before, after)), simd_dot(before, after))
                    XCTAssertEqual(radians * 180 / .pi, degrees, accuracy: 0.001)
                    XCTAssertGreaterThan(bent.positions[wrist].z, original.positions[wrist].z)
                case .skin, .biceps, .triceps:
                    XCTAssertNotEqual(original.positions, bent.positions)
                }
            }
        }
    }

    func testSurfaceAndDistalTendonsFollowTheForearm() throws {
        let meshes = try ArmMesh.load()
        let pose = ElbowPose(meshes: meshes)
        for degrees: Float in [50, 100] {
            let rotation = ElbowPose.rotation(degrees)
            for (original, bent) in zip(meshes, pose.posed(at: degrees)) {
                guard original.part == .skin || original.part == .triceps ||
                    original.id == "arm.right.biceps.long" else { continue }
                let points = original.positions
                let distal = try XCTUnwrap(points.indices.min { points[$0].y < points[$1].y })
                let proximal = try XCTUnwrap(points.indices.max { points[$0].y < points[$1].y })
                let expected = ElbowPose.pivot + rotation.act(points[distal] - ElbowPose.pivot)
                XCTAssertLessThan(simd_distance(bent.positions[distal], expected), 1e-6, original.id)
                XCTAssertLessThan(simd_distance(bent.positions[proximal], points[proximal]), 1e-6, original.id)
            }
        }
    }
}
