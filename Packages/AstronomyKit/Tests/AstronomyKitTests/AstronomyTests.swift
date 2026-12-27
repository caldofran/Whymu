import AstronomyKit
import Foundation
import Testing
import simd

struct AstronomyTests {
    private struct Fixture: Decodable {
        let orbitSamples: [Int]
        let snapshots: [Snapshot]
    }

    private struct Snapshot: Decodable {
        let epochMilliseconds: Double
        let latitude: Double
        let longitude: Double
        let positions: [String: SIMD3<Double>]
        let spins: [String: Double]
        let orbits: [String: [SIMD3<Double>]]
        let sky: [String: SIMD2<Double>]

        var date: Date { Date(timeIntervalSince1970: epochMilliseconds / 1_000) }
    }

    private func fixture() throws -> Fixture {
        let url = try #require(Bundle.module.url(forResource: "web-astronomy", withExtension: "json"))
        return try JSONDecoder().decode(Fixture.self, from: Data(contentsOf: url))
    }

    @Test func positionsMatchWeb() throws {
        for snapshot in try fixture().snapshots {
            let actual = Astronomy.positions(snapshot.date)
            #expect(actual.keys.sorted() == snapshot.positions.keys.sorted())
            for (id, expected) in snapshot.positions {
                let point = try #require(actual[id])
                #expect(simd_distance(point, expected) < 1e-10, "\(id) at \(snapshot.date): \(point), expected \(expected)")
            }
        }
    }

    @Test func spinsMatchWeb() throws {
        for snapshot in try fixture().snapshots {
            for (id, expected) in snapshot.spins {
                let spin = Astronomy.spin(id, at: snapshot.date)
                let difference = atan2(sin(spin - expected), cos(spin - expected))
                #expect((0..<(2 * .pi)).contains(spin))
                #expect(abs(difference) < 1e-8, "\(id) at \(snapshot.date): \(spin), expected \(expected)")
            }
        }
    }

    @Test func closedOrbitPathsMatchWeb() throws {
        let fixture = try fixture()
        for snapshot in fixture.snapshots {
            #expect(Astronomy.orbit("Sun", at: snapshot.date).isEmpty)
            for (id, expected) in snapshot.orbits {
                let path = Astronomy.orbit(id, at: snapshot.date)
                try #require(path.count == 129, "\(id) at \(snapshot.date)")
                #expect(path.first == path.last)
                let point = try #require(snapshot.positions[id])
                #expect(simd_distance(path[0], point) < 1e-10)
                // The lunar state uses finite differences of positions 0.864 seconds before and after the date.
                let tolerance = id == "Moon" ? 1e-8 : 1e-9
                for (index, sample) in zip(fixture.orbitSamples, expected) {
                    #expect(simd_distance(path[index], sample) < tolerance, "\(id)[\(index)] at \(snapshot.date): \(path[index]), expected \(sample)")
                }
            }
        }
    }

    @Test func skyMatchesWeb() throws {
        for snapshot in try fixture().snapshots {
            let actual = Astronomy.sky(snapshot.date, latitude: snapshot.latitude, longitude: snapshot.longitude)
            #expect(actual.keys.sorted() == snapshot.sky.keys.sorted())
            #expect(actual.values.contains { $0.y > 0 })
            #expect(actual.values.contains { $0.y < 0 })
            for (id, expected) in snapshot.sky {
                let direction = try #require(actual[id])
                #expect((0..<360).contains(direction.x))
                #expect((-90...90).contains(direction.y))
                let azimuthError = abs(direction.x - expected.x)
                #expect(min(azimuthError, 360 - azimuthError) < 1e-7, "\(id) at \(snapshot.date): \(direction), expected \(expected)")
                #expect(abs(direction.y - expected.y) < 1e-7, "\(id) at \(snapshot.date): \(direction), expected \(expected)")
            }
        }
    }

    @Test func rejectsInvalidDatesObserversAndIDs() {
        let now = Date()
        let invalid = Date(timeIntervalSince1970: .infinity)
        #expect(Astronomy.positions(invalid).isEmpty)
        #expect(Astronomy.spin("Sun", at: invalid) == 0)
        #expect(Astronomy.orbit("Earth", at: invalid).isEmpty)
        #expect(Astronomy.sky(invalid, latitude: 0, longitude: 0).isEmpty)
        #expect(Astronomy.sky(now, latitude: .nan, longitude: 0).isEmpty)
        #expect(Astronomy.sky(now, latitude: 0, longitude: -181).isEmpty)
        #expect(Astronomy.orbit("ISS", at: now).isEmpty)
        #expect(Astronomy.spin("Belt", at: now) == 0)
    }
}
