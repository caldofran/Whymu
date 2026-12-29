import Foundation
import os

let armSignposter = OSSignposter(subsystem: "org.caldofran.Whymu", category: "Anatomy")

enum ArmLayer: String, CaseIterable {
    case skin, bones, muscles

    func title(_ english: Bool) -> String {
        switch self {
        case .skin: english ? "Surface" : "Superficie"
        case .bones: english ? "Bones" : "Huesos"
        case .muscles: english ? "Muscles" : "Músculos"
        }
    }
}

enum ArmPart: String, CaseIterable {
    case skin, humerus, radius, ulna, biceps, triceps

    var layer: ArmLayer {
        switch self {
        case .skin: .skin
        case .humerus, .radius, .ulna: .bones
        case .biceps, .triceps: .muscles
        }
    }

    var meshIDs: [String] {
        let base = "arm.right." + rawValue
        switch self {
        case .biceps: return [base + ".short", base + ".long"]
        case .triceps: return [base + ".medial", base + ".lateral", base + ".long"]
        default: return [base]
        }
    }

    func title(_ english: Bool) -> String {
        switch self {
        case .skin: english ? "Illustrative surface" : "Superficie ilustrativa"
        case .humerus: english ? "Humerus" : "Húmero"
        case .radius: english ? "Radius" : "Radio"
        case .ulna: english ? "Ulna" : "Cúbito"
        case .biceps: english ? "Biceps" : "Bíceps"
        case .triceps: english ? "Triceps" : "Tríceps"
        }
    }
}

struct ArmState: Equatable {
    private(set) var layers: Set<ArmLayer> = [.bones, .muscles]
    private(set) var selected: ArmPart?
    var yaw: Float = -1.32
    var pitch: Float = 0 {
        didSet { pitch = min(1.2, max(-1.2, pitch)) }
    }
    var zoom: Float = 1 {
        didSet { zoom = min(Self.zoomRange.upperBound, max(Self.zoomRange.lowerBound, zoom)) }
    }

    // Rotation relative to this mesh's starting pose, in degrees.
    static let motionRange: ClosedRange<Float> = 0...100
    static let zoomRange: ClosedRange<Float> = 0.65...3.5
    private(set) var flexion: Float = 0
    private(set) var isPlaying = false
    private var extending = false
    var slow = false

    mutating func setFlexion(_ degrees: Float) {
        pause()
        flexion = min(Self.motionRange.upperBound, max(Self.motionRange.lowerBound, degrees))
        extending = flexion == Self.motionRange.upperBound
    }

    mutating func pause() {
        isPlaying = false
    }

    mutating func togglePlayback() {
        isPlaying.toggle()
    }

    // One outward and return trip. Pausing retains the direction of travel.
    mutating func advance(seconds: Float) {
        guard isPlaying, seconds > 0 else { return }
        let upper = Self.motionRange.upperBound
        let phase = (extending ? 2 * upper - flexion : flexion) + seconds * (slow ? 12.5 : 25)
        if phase >= 2 * upper {
            setFlexion(0)
        } else {
            extending = phase >= upper
            flexion = extending ? 2 * upper - phase : phase
        }
    }

    mutating func nextStillPose() {
        pause()
        flexion = min(Self.motionRange.upperBound, max(0, flexion + (extending ? -25 : 25)))
        if flexion == 0 || flexion == Self.motionRange.upperBound { extending.toggle() }
    }

    // The opaque envelope covers the interior. Remember the layers underneath it.
    func isVisible(_ part: ArmPart) -> Bool {
        layers.contains(.skin) ? part == .skin : layers.contains(part.layer)
    }

    mutating func toggle(_ layer: ArmLayer) {
        pause()
        if layers.contains(layer) {
            layers.remove(layer)
        } else {
            layers.insert(layer)
        }
        if let selected, !isVisible(selected) { self.selected = nil }
    }

    mutating func showBones() {
        pause()
        layers = [.bones]
        if let selected, !isVisible(selected) { self.selected = nil }
    }

    mutating func select(_ part: ArmPart) {
        guard isVisible(part) else { return }
        pause()
        selected = selected == part ? nil : part
    }
}

struct ArmMesh {
    let id: String
    let part: ArmPart
    let positions: [SIMD3<Float>]
    let indices: [UInt32]

    private struct RawMesh: Decodable {
        let id: String
        let positions: [Float]
        let indices: [UInt32]
    }

    static func load() throws -> [ArmMesh] {
        let measurement = armSignposter.beginInterval("Decode arm asset")
        defer { armSignposter.endInterval("Decode arm asset", measurement) }
        guard let url = Bundle.main.url(forResource: "Arm", withExtension: "json") else {
            throw CocoaError(.fileNoSuchFile)
        }
        let source = try JSONDecoder().decode([RawMesh].self, from: Data(contentsOf: url))
        var expected = Dictionary(uniqueKeysWithValues: ArmPart.allCases.flatMap { part in
            part.meshIDs.map { ($0, part) }
        })
        let meshes = try source.map { item -> ArmMesh in
            let xyz = item.positions
            guard let part = expected.removeValue(forKey: item.id),
                  !xyz.isEmpty, xyz.count.isMultiple(of: 3),
                  !item.indices.isEmpty, item.indices.count.isMultiple(of: 3),
                  item.indices.allSatisfy({ Int($0) < xyz.count / 3 }) else {
                throw CocoaError(.fileReadCorruptFile)
            }
            let vertices = stride(from: 0, to: xyz.count, by: 3).map {
                SIMD3(xyz[$0], xyz[$0 + 1], xyz[$0 + 2])
            }
            return ArmMesh(id: item.id, part: part, positions: vertices, indices: item.indices)
        }
        guard expected.isEmpty else { throw CocoaError(.fileReadCorruptFile) }
        return meshes
    }
}
