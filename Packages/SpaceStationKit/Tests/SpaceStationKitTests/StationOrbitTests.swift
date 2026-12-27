import Foundation
import SpaceStationKit
import Testing

struct StationOrbitTests {
    @Test func estimatesMatchWebAtEpochAndBothWindowEdges() throws {
        // Generated with locateISS in src/iss.ts using the bundled CelesTrak snapshot.
        let fixtures: [(Double, Double, Double, Double, Double)] = [
            (1_798_131_103.133, 2.6979837846, -91.1469944348, 412.8059893924, 27_602.0982850727),
            (1_798_217_503.133, -0.0000004999, 85.0363625054, 421.8795947552, 27_565.0917383039),
            (1_798_297_815, 22.8933591728, -94.5375324823, 413.0420883399, 27_608.0279303116),
            (1_798_476_703.133, -9.0337605365, -105.6020888967, 414.5748760170, 27_595.6476786828),
        ]
        for (unix, latitude, longitude, altitude, speed) in fixtures {
            let fix = try #require(StationOrbit.bundled.fix(at: Date(timeIntervalSince1970: unix)))
            #expect(!fix.demo)
            #expect(fix.source == "CelesTrak")
            #expect(fix.epoch == Date(timeIntervalSince1970: 1_798_217_503.133))
            check(fix, latitude: latitude, longitude: longitude, altitude: altitude, speed: speed)
        }
    }

    @Test func demoMatchesWebFromLaunchAndOutsideWindow() throws {
        let fixtures: [(Double, Double, Double, Double)] = [
            (911_544_000, 0, -159.0831076713, 420),
            (911_545_380, 51.8055126507, -76.3622892983, 433.1682821843),
            (1_608_574_800, -49.9873892106, -116.2446405438, 432.5030583503),
            (1_798_131_103.132, 48.5202877779, 76.6640009511, 431.9609398001),
            (1_798_476_703.134, 40.8433258712, 52.7354495093, 429.1046690120),
        ]
        #expect(StationOrbit.bundled.fix(at: StationOrbit.launchDate.addingTimeInterval(-0.001)) == nil)
        #expect(StationOrbit.bundled.fix(at: Date(timeIntervalSince1970: .infinity)) == nil)
        for (unix, latitude, longitude, altitude) in fixtures {
            let fix = try #require(StationOrbit.bundled.fix(at: Date(timeIntervalSince1970: unix)))
            #expect(fix.demo)
            #expect(fix.epoch == nil)
            check(fix, latitude: latitude, longitude: longitude, altitude: altitude, speed: 27_566.1701444931)
        }
    }

    private func check(_ actual: StationFix, latitude: Double, longitude: Double, altitude: Double, speed: Double) {
        #expect(abs(actual.latitude - latitude) < 0.00003)
        #expect(abs(actual.longitude - longitude) < 0.00003)
        #expect(abs(actual.altitude - altitude) < 0.003)
        #expect(abs(actual.speed - speed) < 0.005)
    }
}
