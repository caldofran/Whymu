internal import CAstronomy
import Foundation
import simd

public enum Astronomy {
    private static let bodies: [String: astro_body_t] = [
        "Sun": BODY_SUN,
        "Mercury": BODY_MERCURY,
        "Venus": BODY_VENUS,
        "Earth": BODY_EARTH,
        "Mars": BODY_MARS,
        "Jupiter": BODY_JUPITER,
        "Saturn": BODY_SATURN,
        "Uranus": BODY_URANUS,
        "Neptune": BODY_NEPTUNE,
        "Pluto": BODY_PLUTO,
        "Moon": BODY_MOON,
    ]

    // The C library uses a shared Pluto cache and lunar performance counter.
    private static let engineLock = NSLock()
    private static let equatorialToEcliptic = Astronomy_Rotation_EQJ_ECL()
    private static let j2000Milliseconds = 946_728_000_000.0
    private static let secondsPerDay = 86_400.0
    private static let radiansPerDegree = Double.pi / 180
    private static let segments = 128
    private static let directions = (1..<segments).map { index in
        let angle = Double(index) * 2 * .pi / Double(segments)
        return (cos(angle), sin(angle))
    }

    /// Parent-relative positions in astronomical units, in the J2000 mean ecliptic frame.
    public static func positions(_ date: Date) -> [String: SIMD3<Double>] {
        guard let time = time(at: date) else { return [:] }

        return engineLock.withLock {
            var positions: [String: SIMD3<Double>] = ["Sun": .zero]
            for (id, body) in bodies where body != BODY_SUN {
                let vector = body == BODY_MOON
                    ? Astronomy_GeoMoon(time)
                    : Astronomy_HelioVector(body, time)
                let ecliptic = Astronomy_RotateVector(equatorialToEcliptic, vector)
                if ecliptic.status == ASTRO_SUCCESS {
                    positions[id] = SIMD3(ecliptic.x, ecliptic.y, ecliptic.z)
                }
            }
            let jovian = Astronomy_JupiterMoons(time)
            for moon in GalileanMoon.allCases {
                let ecliptic = Astronomy_RotateState(equatorialToEcliptic, moon.state(in: jovian))
                if ecliptic.status == ASTRO_SUCCESS {
                    positions[moon.rawValue] = SIMD3(ecliptic.x, ecliptic.y, ecliptic.z)
                }
            }
            return positions
        }
    }

    /// Prime-meridian angle in radians, in the range [0, 2π). Unknown IDs return zero.
    public static func spin(_ id: String, at date: Date) -> Double {
        guard var time = time(at: date) else { return 0 }

        let degrees: Double
        if let moon = GalileanMoon(rawValue: id) {
            degrees = moon.spinDegrees(days: time.tt)
        } else if let body = bodies[id] {
            let axis = engineLock.withLock { Astronomy_RotationAxis(body, &time) }
            guard axis.status == ASTRO_SUCCESS else { return 0 }
            degrees = axis.spin
        } else {
            return 0
        }
        let normalized = (degrees.truncatingRemainder(dividingBy: 360) + 360)
            .truncatingRemainder(dividingBy: 360)
        return normalized * radiansPerDegree
    }

    /// Closed osculating ellipse with its parent at one focus, in the same frame and units as `positions`.
    /// The Sun and unknown IDs have no orbit.
    public static func orbit(_ id: String, at date: Date) -> [SIMD3<Double>] {
        guard let time = time(at: date) else { return [] }
        guard let (state, gm) = engineLock.withLock({ orbitalState(id, time: time) }) else { return [] }

        let ecliptic = Astronomy_RotateState(equatorialToEcliptic, state)
        guard ecliptic.status == ASTRO_SUCCESS else { return [] }

        let position = SIMD3(ecliptic.x, ecliptic.y, ecliptic.z)
        let velocity = SIMD3(ecliptic.vx, ecliptic.vy, ecliptic.vz)
        let angularMomentum = simd_cross(position, velocity)
        let radial = position * (1 / simd_length(position))
        let normal = angularMomentum * (1 / simd_length(angularMomentum))
        let tangent = simd_cross(normal, radial)
        let semilatusRectum = simd_length_squared(angularMomentum) / gm
        let velocityTerm = simd_cross(velocity, angularMomentum) * (1 / gm)
        let radialEccentricity = simd_dot(velocityTerm, radial) - 1
        let tangentEccentricity = simd_dot(velocityTerm, tangent)

        var points: [SIMD3<Double>] = [position]
        points.reserveCapacity(segments + 1)
        for (cosine, sine) in directions {
            // The radius along any unit direction u in the orbital plane is p / (1 + e·u).
            let radius = semilatusRectum / (1 + radialEccentricity * cosine + tangentEccentricity * sine)
            points.append(radius * (radial * cosine + tangent * sine))
        }
        points.append(position)
        return points
    }

    /// Apparent azimuth (clockwise from north) and altitude, both in degrees, at sea level.
    /// Latitude is north-positive and longitude is east-positive. Altitudes can be below the horizon.
    public static func sky(_ date: Date, latitude: Double, longitude: Double) -> [String: SIMD2<Double>] {
        guard var time = time(at: date), (-90...90).contains(latitude), (-180...180).contains(longitude) else {
            return [:]
        }
        let observer = Astronomy_MakeObserver(latitude, longitude, 0)
        return engineLock.withLock {
            var directions: [String: SIMD2<Double>] = [:]
            for (id, body) in bodies where body != BODY_EARTH {
                let equator = Astronomy_Equator(body, &time, observer, EQUATOR_OF_DATE, ABERRATION)
                if equator.status == ASTRO_SUCCESS {
                    let horizon = Astronomy_Horizon(&time, observer, equator.ra, equator.dec, REFRACTION_NORMAL)
                    directions[id] = SIMD2(horizon.azimuth, horizon.altitude)
                }
            }
            return directions
        }
    }

    private static func time(at date: Date) -> astro_time_t? {
        // The web ephemeris takes a JavaScript Date with millisecond precision.
        let milliseconds = (date.timeIntervalSince1970 * 1_000).rounded()
        let days = (milliseconds - j2000Milliseconds) / (secondsPerDay * 1_000)
        // Stay within the C ephemeris table for Pluto, also excluding nonfinite dates.
        guard abs(days) < 730_000 else { return nil }
        let time = Astronomy_TimeFromDays(days)
        return abs(time.tt) < 730_000 ? time : nil
    }

    private static func orbitalState(_ id: String, time: astro_time_t) -> (astro_state_vector_t, Double)? {
        if let moon = GalileanMoon(rawValue: id) {
            return (moon.state(in: Astronomy_JupiterMoons(time)), moon.gm)
        }
        guard let body = bodies[id], body != BODY_SUN else { return nil }
        if body == BODY_MOON {
            return (Astronomy_GeoMoonState(time), Astronomy_MassProduct(BODY_EMB))
        }
        let gm = Astronomy_MassProduct(BODY_SUN) + Astronomy_MassProduct(body)
        return (Astronomy_HelioState(body, time), gm)
    }

    private enum GalileanMoon: String, CaseIterable {
        case io = "Io"
        case europa = "Europa"
        case ganymede = "Ganymede"
        case callisto = "Callisto"

        func state(in moons: astro_jupiter_moons_t) -> astro_state_vector_t {
            switch self {
            case .io: moons.io
            case .europa: moons.europa
            case .ganymede: moons.ganymede
            case .callisto: moons.callisto
            }
        }

        // GM in km³/s² from JPL's JUP365 solution.
        // https://ssd.jpl.nasa.gov/sats/phys_par/sep.html
        var gm: Double {
            let moonGM: Double = switch self {
            case .io: 5_959.91547
            case .europa: 3_202.7121
            case .ganymede: 9_887.83275
            case .callisto: 7_179.2834
            }
            let jupiterGM = 126_686_531.9
            let conversion = (secondsPerDay * secondsPerDay) / (KM_PER_AU * KM_PER_AU * KM_PER_AU)
            return (jupiterGM + moonGM) * conversion
        }

        // IAU prime meridians and corrections from NAIF kernel pck00011.
        // https://naif.jpl.nasa.gov/pub/naif/generic_kernels/pck/pck00011.tpc
        func spinDegrees(days: Double) -> Double {
            let (angle, rate, terms): (Double, Double, [(JupiterAngle, Double)]) = switch self {
            case .io: (200.39, 203.4889538, [(.j3, -0.085), (.j4, -0.022)])
            case .europa: (36.022, 101.3747235, [(.j4, -0.98), (.j5, -0.054), (.j6, -0.014), (.j7, -0.008)])
            case .ganymede: (44.064, 50.3176081, [(.j4, 0.033), (.j5, -0.389), (.j6, -0.082)])
            case .callisto: (259.51, 21.5710715, [(.j5, 0.061), (.j6, -0.533), (.j8, -0.009)])
            }
            return terms.reduce(angle + rate * days) { spin, term in
                let (argument, amplitude) = term
                return spin + amplitude * sin(argument.radians(centuries: days / 36_525))
            }
        }
    }

    private enum JupiterAngle {
        case j3, j4, j5, j6, j7, j8

        func radians(centuries: Double) -> Double {
            let (phase, frequency): (Double, Double) = switch self {
            case .j3: (283.9, 4_850.7)
            case .j4: (355.8, 1_191.3)
            case .j5: (119.9, 262.1)
            case .j6: (229.8, 64.3)
            case .j7: (352.25, 2_382.6)
            case .j8: (113.35, 6_070.0)
            }
            return (phase + frequency * centuries) * radiansPerDegree
        }
    }
}
