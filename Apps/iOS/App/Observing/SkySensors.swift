import CoreLocation
import CoreMotion
import Observation
import UIKit
import simd

struct SkyCoordinates: Equatable, Sendable {
    let latitude: Double
    let longitude: Double
}

// Core Motion's north-aligned frame uses north, west and up as its positive axes.
struct SkyPose {
    let right: SIMD3<Double>
    let up: SIMD3<Double>
    let forward: SIMD3<Double>

    init(azimuth: Double, altitude: Double) {
        forward = Self.vector(azimuth: azimuth, altitude: altitude)
        right = Self.vector(azimuth: azimuth + 90, altitude: 0)
        up = simd_cross(right, forward)
    }

    init(matrix: CMRotationMatrix, orientation: UIInterfaceOrientation) {
        let deviceRight = SIMD3(matrix.m11, matrix.m12, matrix.m13)
        let deviceUp = SIMD3(matrix.m21, matrix.m22, matrix.m23)
        forward = -SIMD3(matrix.m31, matrix.m32, matrix.m33)
        switch orientation {
        case .landscapeLeft:
            right = deviceUp
            up = -deviceRight
        case .landscapeRight:
            right = -deviceUp
            up = deviceRight
        case .portraitUpsideDown:
            right = -deviceRight
            up = -deviceUp
        default:
            right = deviceRight
            up = deviceUp
        }
    }

    static func vector(azimuth: Double, altitude: Double) -> SIMD3<Double> {
        let bearing = azimuth * .pi / 180
        let elevation = altitude * .pi / 180
        return SIMD3(cos(elevation) * cos(bearing), -cos(elevation) * sin(bearing), sin(elevation))
    }

    func project(_ direction: SIMD3<Double>, into size: CGSize) -> CGPoint? {
        let depth = simd_dot(forward, direction)
        guard depth > 0.08 else { return nil }
        let focal = min(size.width, size.height) * 0.70
        return CGPoint(x: size.width / 2 + simd_dot(right, direction) * focal / depth,
                       y: size.height / 2 - simd_dot(up, direction) * focal / depth)
    }
}

@Observable
@MainActor
final class SkySensors: NSObject, CLLocationManagerDelegate {
    enum LocationState {
        case idle, waiting, found, unavailable
    }

    enum MotionState {
        case manual, waiting, trueNorth, magneticNorth, unavailable
    }

    private(set) var locationState: LocationState = .idle
    private(set) var motionState: MotionState = .manual
    private(set) var coordinates: SkyCoordinates?
    private(set) var matrix: CMRotationMatrix?
    @ObservationIgnored private let motion = CMMotionManager()
    @ObservationIgnored private var locator: CLLocationManager?
    @ObservationIgnored private var motionTask: Task<Void, Never>?

    func requestLocation() {
        stopLocation()
        coordinates = nil
        let manager = CLLocationManager()
        locator = manager
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyKilometer
        locationState = .waiting
        applyLocationAuthorization(manager.authorizationStatus, ask: true)
    }

    func stopLocation() {
        locator?.stopUpdatingLocation()
        locator?.delegate = nil
        locator = nil
        if locationState == .waiting { locationState = .idle }
    }

    private func applyLocationAuthorization(_ status: CLAuthorizationStatus, ask: Bool) {
        guard locationState == .waiting, let locator else { return }
        switch status {
        case .notDetermined:
            if ask { locator.requestWhenInUseAuthorization() }
        case .authorizedWhenInUse, .authorizedAlways:
            locator.requestLocation()
        default:
            locationState = .unavailable
            stopLocation()
        }
    }

    nonisolated func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        let status = manager.authorizationStatus
        Task { @MainActor [weak self] in self?.applyLocationAuthorization(status, ask: false) }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let fix = locations.last, fix.horizontalAccuracy >= 0 else {
            Task { @MainActor [weak self] in self?.locationFailed() }
            return
        }
        let coordinates = SkyCoordinates(latitude: fix.coordinate.latitude, longitude: fix.coordinate.longitude)
        Task { @MainActor [weak self] in
            guard let self, self.locationState == .waiting else { return }
            self.coordinates = coordinates
            self.locationState = .found
            self.stopLocation()
        }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didFailWithError error: any Error) {
        Task { @MainActor [weak self] in self?.locationFailed() }
    }

    private func locationFailed() {
        guard locationState == .waiting else { return }
        locationState = .unavailable
        stopLocation()
    }

    func startMotion(needsTrueNorth: Bool) {
        stopMotion()
        let frames = CMMotionManager.availableAttitudeReferenceFrames()
        let frame: CMAttitudeReferenceFrame = needsTrueNorth && frames.contains(.xTrueNorthZVertical)
            ? .xTrueNorthZVertical : .xMagneticNorthZVertical
        guard motion.isDeviceMotionAvailable, frames.contains(frame) else {
            motionState = .unavailable
            return
        }
        motionState = .waiting
        motion.deviceMotionUpdateInterval = 1 / 24
        motion.startDeviceMotionUpdates(using: frame)
        motionTask = Task { @MainActor [weak self] in
            let start = ContinuousClock.now
            while !Task.isCancelled {
                guard let self else { return }
                if let sample = self.motion.deviceMotion {
                    self.matrix = sample.attitude.rotationMatrix
                    self.motionState = frame == .xTrueNorthZVertical ? .trueNorth : .magneticNorth
                } else if start.duration(to: .now) > .seconds(3) {
                    self.stopMotion()
                    self.motionState = .unavailable
                    return
                }
                try? await Task.sleep(for: .milliseconds(42))
            }
        }
    }

    func stopMotion() {
        motionTask?.cancel()
        motionTask = nil
        motion.stopDeviceMotionUpdates()
        matrix = nil
        motionState = .manual
    }
}
