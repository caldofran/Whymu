import Foundation

enum OrbitalElements: Codable, Sendable {
    case omm(OMM)
    case tle(TLE)

    enum Provider: Sendable {
        case celesTrak
        case whereTheISSAt

        var source: String {
            switch self {
            case .celesTrak: "CelesTrak"
            case .whereTheISSAt: "Where the ISS at?"
            }
        }

        var url: URL {
            switch self {
            case .celesTrak:
                URL(string: "https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=JSON")!
            case .whereTheISSAt:
                URL(string: "https://api.wheretheiss.at/v1/satellites/25544/tles")!
            }
        }
    }

    struct Parameters: Sendable {
        let epoch: Date
        let calculationEpoch: Date
        let meanMotion: Double
        let eccentricity: Double
        let inclination: Double
        let node: Double
        let pericenter: Double
        let meanAnomaly: Double
        let drag: Double
        let meanMotionDot: Double
        let meanMotionDoubleDot: Double
    }

    struct OMM: Codable, Sendable {
        let noradID: Int
        let epoch: String
        let meanMotion: Double
        let eccentricity: Double
        let inclination: Double
        let node: Double
        let pericenter: Double
        let meanAnomaly: Double
        let drag: Double
        let meanMotionDot: Double
        let meanMotionDoubleDot: Double
        let theory: String?
        let timeSystem: String?
        let frame: String?
        let ephemerisType: Int?

        enum CodingKeys: String, CodingKey {
            case noradID = "NORAD_CAT_ID"
            case epoch = "EPOCH"
            case meanMotion = "MEAN_MOTION"
            case eccentricity = "ECCENTRICITY"
            case inclination = "INCLINATION"
            case node = "RA_OF_ASC_NODE"
            case pericenter = "ARG_OF_PERICENTER"
            case meanAnomaly = "MEAN_ANOMALY"
            case drag = "BSTAR"
            case meanMotionDot = "MEAN_MOTION_DOT"
            case meanMotionDoubleDot = "MEAN_MOTION_DDOT"
            case theory = "MEAN_ELEMENT_THEORY"
            case timeSystem = "TIME_SYSTEM"
            case frame = "REF_FRAME"
            case ephemerisType = "EPHEMERIS_TYPE"
        }

        var parameters: Parameters? {
            guard noradID == 25_544,
                  (theory ?? "SGP4") == "SGP4",
                  (timeSystem ?? "UTC") == "UTC",
                  (frame ?? "TEME") == "TEME",
                  (ephemerisType ?? 0) == 0,
                  let match = epoch.wholeMatch(of: /([0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2})(?:\.([0-9]{1,6}))?Z?/)
            else { return nil }

            let iso = String(match.1) + "Z"
            let style = Date.ISO8601FormatStyle()
            guard let wholeSecond = try? style.parse(iso), style.format(wholeSecond) == iso else { return nil }
            let milliseconds = (String(match.2 ?? "") + "000").prefix(3)
            guard let fraction = Double(milliseconds) else { return nil }
            // The web tracker normalizes CelesTrak epochs to millisecond precision.
            let millisecondsSince1970 = wholeSecond.timeIntervalSince1970 * 1_000 + fraction
            let date = Date(timeIntervalSince1970: millisecondsSince1970 / 1_000)
            return Parameters(
                epoch: date, calculationEpoch: date, meanMotion: meanMotion, eccentricity: eccentricity,
                inclination: inclination, node: node, pericenter: pericenter, meanAnomaly: meanAnomaly,
                drag: drag, meanMotionDot: meanMotionDot, meanMotionDoubleDot: meanMotionDoubleDot
            )
        }
    }

    struct TLE: Codable, Sendable {
        let line1: String
        let line2: String

        var parameters: Parameters? {
            let first = Array(line1.utf8)
            let second = Array(line2.utf8)
            guard line1.hasPrefix("1 25544U "), line2.hasPrefix("2 25544 "),
                  Self.validChecksum(first), Self.validChecksum(second) else { return nil }

            let epochField = Self.field(first, 18..<32)
            guard let match = epochField.wholeMatch(of: /([0-9]{2})([0-9]{3}\.[0-9]{8})/),
                  let shortYear = Int(match.1), let day = Double(match.2),
                  let inclination = Self.number(second, 8..<16),
                  let node = Self.number(second, 17..<25),
                  let eccentricity = Double("0." + Self.field(second, 26..<33).replacingOccurrences(of: " ", with: "0")),
                  let pericenter = Self.number(second, 34..<42),
                  let meanAnomaly = Self.number(second, 43..<51),
                  let meanMotion = Self.number(second, 52..<63),
                  let drag = Self.impliedDecimal(first, 53..<61),
                  let meanMotionDot = Self.number(first, 33..<43),
                  let meanMotionDoubleDot = Self.impliedDecimal(first, 44..<52)
            else { return nil }

            let year = shortYear < 57 ? 2_000 + shortYear : 1_900 + shortYear
            var calendar = Calendar(identifier: .gregorian)
            calendar.timeZone = TimeZone(secondsFromGMT: 0)!
            guard let start = calendar.date(from: DateComponents(year: year, month: 1, day: 1)),
                  let nextYear = calendar.date(byAdding: .year, value: 1, to: start), day >= 1
            else { return nil }
            let offset = (day - 1) * 86_400
            let millisecondsSince1970 = start.timeIntervalSince1970 * 1_000 + (offset * 1_000).rounded()
            let date = Date(timeIntervalSince1970: millisecondsSince1970 / 1_000)
            guard date < nextYear else { return nil }

            return Parameters(
                epoch: date, calculationEpoch: start.addingTimeInterval(offset),
                meanMotion: meanMotion, eccentricity: eccentricity, inclination: inclination, node: node,
                pericenter: pericenter, meanAnomaly: meanAnomaly, drag: drag,
                meanMotionDot: meanMotionDot, meanMotionDoubleDot: meanMotionDoubleDot
            )
        }

        private static func validChecksum(_ line: [UInt8]) -> Bool {
            guard line.count == 69, let check = line.last, (48...57).contains(check),
                  line.allSatisfy({ (32...126).contains($0) }) else { return false }
            let sum = line.dropLast().reduce(0) { count, byte in
                switch byte {
                case 48...57: count + Int(byte - 48)
                case 45: count + 1
                default: count
                }
            }
            return sum % 10 == Int(check - 48)
        }

        private static func field(_ line: [UInt8], _ range: Range<Int>) -> String {
            String(decoding: line[range], as: UTF8.self)
        }

        private static func number(_ line: [UInt8], _ range: Range<Int>) -> Double? {
            Double(field(line, range).trimmingCharacters(in: .whitespaces))
        }

        private static func impliedDecimal(_ line: [UInt8], _ range: Range<Int>) -> Double? {
            let value = field(line, range)
            guard let match = value.wholeMatch(of: /([+ -])([0-9]{5})([+-][0-9])/) else { return nil }
            let sign = match.1 == "-" ? "-" : ""
            return Double("\(sign)0.\(match.2)e\(match.3)")
        }
    }

    var provider: Provider {
        switch self {
        case .omm: .celesTrak
        case .tle: .whereTheISSAt
        }
    }

    var parameters: Parameters? {
        switch self {
        case let .omm(omm): omm.parameters
        case let .tle(tle): tle.parameters
        }
    }

    static func decode(_ data: Data, from provider: Provider) -> OrbitalElements? {
        let decoder = JSONDecoder()
        switch provider {
        case .celesTrak:
            // CelesTrak's GP query usually returns a one-record JSON array.
            if let array = try? decoder.decode([OMM].self, from: data), let first = array.first {
                return .omm(first)
            }
            return (try? decoder.decode(OMM.self, from: data)).map(Self.omm)
        case .whereTheISSAt:
            return (try? decoder.decode(TLE.self, from: data)).map(Self.tle)
        }
    }

    // Same CelesTrak GP snapshot as src/iss.ts, downloaded on 2026-12-26.
    static let bundled: OrbitalElements = .omm(OMM(
        noradID: 25_544, epoch: "2026-12-25T16:51:43.133184", meanMotion: 15.4999616,
        eccentricity: 0.00066468, inclination: 51.6324, node: 72.1812, pericenter: 167.1757,
        meanAnomaly: 192.9402, drag: 0.00011918023, meanMotionDot: 6.352e-5, meanMotionDoubleDot: 0,
        theory: nil, timeSystem: nil, frame: nil, ephemerisType: 0
    ))
}
