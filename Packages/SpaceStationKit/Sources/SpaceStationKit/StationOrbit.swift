internal import CSGP4
import Foundation
import simd

public struct StationFix: Sendable {
    /// Geodetic latitude and east-positive longitude, in degrees.
    public let latitude: Double
    public let longitude: Double
    /// Height above the WGS-84 ellipsoid, in kilometers.
    public let altitude: Double
    /// Inertial speed in kilometers per hour.
    public let speed: Double
    public let demo: Bool
    public let epoch: Date?
    public let source: String
}

public struct StationOrbit: Sendable {
    private let downloaded: StationEstimate?
    private static let offline = StationEstimate(.bundled)
    public static let launchDate = Date(timeIntervalSince1970: 911_544_000)
    public static let bundled = StationOrbit(downloaded: nil)

    private static let demoRadius = 6_798.137
    private static let demoSpeed = sqrt(398_600.4418 / demoRadius)
    private static let demoPeriod = 2 * Double.pi * demoRadius / demoSpeed
    private static let demoInclination = 51.64 * (Double.pi / 180)

    init(downloaded: StationEstimate?) {
        self.downloaded = downloaded
    }

    /// Calculates the station fix at the requested time, or returns nil before launch.
    public func fix(at date: Date) -> StationFix? {
        guard date >= Self.launchDate, date.timeIntervalSince1970 <= 8.64e12 else { return nil }
        let cached = downloaded.flatMap { $0.applies(at: date) ? $0 : nil }
        let offline = Self.offline.flatMap { $0.applies(at: date) ? $0 : nil }
        if let offline, let cached,
           abs(date.timeIntervalSince(offline.epoch)) < abs(date.timeIntervalSince(cached.epoch)) {
            return offline.fix(at: date) ?? cached.fix(at: date) ?? Self.demo(at: date)
        }
        return cached?.fix(at: date) ?? offline?.fix(at: date) ?? Self.demo(at: date)
    }

    private static func demo(at date: Date) -> StationFix {
        let elapsed = date.timeIntervalSince(launchDate)
        let phase = (elapsed.truncatingRemainder(dividingBy: demoPeriod) / demoPeriod) * 2 * .pi
        let transverse = demoRadius * sin(phase)
        let position = SIMD3(
            demoRadius * cos(phase), transverse * cos(demoInclination), transverse * sin(demoInclination)
        )
        return StationFix(
            position: position, date: date, speed: demoSpeed * 3_600, epoch: nil, source: "Órbita demostrativa"
        )
    }
}

struct StationEstimate: Sendable {
    let elements: OrbitalElements
    let epoch: Date
    private let state: ElsetRec
    private let epochJulian: Double

    init?(_ elements: OrbitalElements) {
        guard let parameters = elements.parameters, parameters.epoch >= StationOrbit.launchDate,
              (0..<1).contains(parameters.eccentricity), (0...180).contains(parameters.inclination),
              parameters.meanMotion > 0 else { return nil }

        let minutesPerDay = 1_440.0
        let radiansPerDegree = Double.pi / 180
        let revolutionsPerRadian = minutesPerDay / (2 * .pi)
        let julian = julianDay(parameters.calculationEpoch)
        var state = ElsetRec()
        state.whichconst = wgs72
        state.jdsatepoch = julian
        state.no_kozai = parameters.meanMotion / revolutionsPerRadian
        state.ecco = parameters.eccentricity
        state.inclo = parameters.inclination * radiansPerDegree
        state.nodeo = parameters.node * radiansPerDegree
        state.argpo = parameters.pericenter * radiansPerDegree
        state.mo = parameters.meanAnomaly * radiansPerDegree
        state.bstar = parameters.drag
        state.ndot = parameters.meanMotionDot / (revolutionsPerRadian * minutesPerDay)
        state.nddot = parameters.meanMotionDoubleDot / (revolutionsPerRadian * minutesPerDay * minutesPerDay)
        let inputs = [state.no_kozai, state.nodeo, state.argpo, state.mo, state.bstar, state.ndot, state.nddot]
        guard inputs.allSatisfy(\.isFinite), sgp4init(CChar(UInt8(ascii: "i")), &state), state.error == 0 else { return nil }

        self.elements = elements
        epoch = parameters.epoch
        epochJulian = julian
        self.state = state
        guard fix(at: epoch) != nil else { return nil }
    }

    func applies(at date: Date) -> Bool {
        (-86_400...259_200).contains(date.timeIntervalSince(epoch))
    }

    func fix(at date: Date) -> StationFix? {
        let minutes = (julianDay(date) - epochJulian) * 1_440
        // SGP4 mutates the record during propagation. Copy it for each query.
        var state = state
        var position = [Double](repeating: 0, count: 3)
        var velocity = [Double](repeating: 0, count: 3)
        guard sgp4(&state, minutes, &position, &velocity), state.error == 0 else { return nil }

        let fix = StationFix(
            position: SIMD3(position[0], position[1], position[2]), date: date,
            speed: simd_length(SIMD3(velocity[0], velocity[1], velocity[2])) * 3_600,
            epoch: epoch, source: elements.provider.source
        )
        guard (-90...90).contains(fix.latitude), (-180...180).contains(fix.longitude),
              (150...700).contains(fix.altitude), (25_000...30_000).contains(fix.speed) else { return nil }
        return fix
    }
}

private func julianDay(_ date: Date) -> Double {
    date.timeIntervalSince1970 / 86_400 + 2_440_587.5
}

extension StationFix {
    fileprivate init(position: SIMD3<Double>, date: Date, speed: Double, epoch: Date?, source: String) {
        // WGS-84 geodetic coordinates from the TEME position and Greenwich sidereal time.
        // https://celestrak.org/columns/v02n03/
        let equatorialRadius = 6_378.137
        let polarRadius = 6_356.7523142
        let flattening = (equatorialRadius - polarRadius) / equatorialRadius
        let eccentricitySquared = 2 * flattening - flattening * flattening
        let horizontal = hypot(position.x, position.y)
        let meridian = atan2(position.y, position.x) - gstime(julianDay(date))
        let turn = 2 * Double.pi
        let longitude = ((meridian + .pi).truncatingRemainder(dividingBy: turn) + turn)
            .truncatingRemainder(dividingBy: turn) - .pi

        var latitude = atan2(position.z, horizontal)
        for _ in 0..<20 {
            let previous = latitude
            let sine = sin(previous)
            let normal = equatorialRadius / sqrt(1 - eccentricitySquared * sine * sine)
            latitude = atan2(position.z + normal * eccentricitySquared * sine, horizontal)
            if abs(latitude - previous) <= 1e-12 { break }
        }
        let sine = sin(latitude)
        let cosine = cos(latitude)
        let radiusAlongNormal = equatorialRadius * sqrt(1 - eccentricitySquared * sine * sine)
        self.latitude = latitude * (180 / .pi)
        self.longitude = longitude * (180 / .pi)
        altitude = horizontal * cosine + position.z * sine - radiusAlongNormal
        self.speed = speed
        demo = epoch == nil
        self.epoch = epoch
        self.source = source
    }
}
