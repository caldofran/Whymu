import RealityKit
import simd

/// A modern illustrative assembly using the same structure as the browser model.
@MainActor
enum StationModel {
    static func make() -> Entity {
        var mesh = StationMesh()
        addTruss(to: &mesh)
        addArrays(to: &mesh)
        addModules(to: &mesh)
        addCupola(to: &mesh)
        addVisitingCraft(to: &mesh)
        addRobotics(to: &mesh)
        let root = Entity()
        root.name = "International Space Station"
        if let entity = mesh.makeEntity() {
            entity.orientation = simd_quatf(angle: 0.21, axis: [1, 0, 0])
                * simd_quatf(angle: -0.32, axis: [0, 1, 0]) * simd_quatf(angle: 0.16, axis: [0, 0, 1])
            root.addChild(entity)
        }
        return root
    }

    private static func addTruss(to mesh: inout StationMesh) {
        let bays: [Float] = [-1.079, -0.934, -0.78, -0.62, -0.465, -0.3, -0.146, 0,
                             0.146, 0.3, 0.465, 0.62, 0.78, 0.934, 1.079]
        let sides: [SIMD2<Float>] = [[-0.038, -0.04], [0.038, -0.04], [0.038, 0.04], [-0.038, 0.04]]
        for side in sides {
            mesh.beam([-1.079, side.x, side.y], [1.079, side.x, side.y], 0.014, .white)
        }
        for (index, x) in bays.enumerated() {
            for (edge, side) in sides.enumerated() {
                let next = sides[(edge + 1) % sides.count]
                let a = SIMD3<Float>(x, side.x, side.y)
                let b = SIMD3<Float>(x, next.x, next.y)
                mesh.beam(a, b, 0.012, .silver)
                guard index + 1 < bays.count else { continue }
                let offset = SIMD3<Float>(bays[index + 1] - x, 0, 0)
                mesh.beam(index.isMultiple(of: 2) ? a : b,
                          (index.isMultiple(of: 2) ? b : a) + offset, 0.009, edge == 2 ? .white : .silver)
            }
        }
        mesh.box([0, 0, 0.023], [0.235, 0.104, 0.11], .shadow)
        for side: Float in [-1, 1] {
            mesh.box([side * 0.29, -0.018, 0], [0.12, 0.055, 0.063], .shadow)
            mesh.box([side * 0.487, 0.008, 0.036], [0.085, 0.056, 0.032], .silver)
            mesh.box([side * 0.487, 0.006, 0.055], [0.061, 0.04, 0.009], .shadow)
            for x in [side * 0.685, side * 0.952] {
                mesh.tube([x - 0.043, 0, 0], [x + 0.043, 0, 0], 0.058, 0.058, .shadow)
                for off: Float in [-0.034, 0.028] {
                    mesh.tube([x + off, 0, 0], [x + off + 0.009, 0, 0], 0.061, 0.061, .silver)
                }
            }
        }
    }

    private static func addArrays(to mesh: inout StationMesh) {
        let cells: [StationFinish] = [.solarA, .solarB, .solarC, .solarD]
        for bank: Float in [-0.952, -0.685, 0.685, 0.952] {
            for side: Float in [-1, 1] {
                let tilt = simd_quatf(angle: 0.11 * side, axis: [1, 0, 0]) * simd_quatf(angle: bank * 0.21, axis: [0, 1, 0])
                let width: Float = 0.204
                let start: Float = 0.132
                let length: Float = abs(bank) > 0.9 ? 0.628 : 0.659
                let middle = start + length / 2
                func p(_ x: Float, _ y: Float, _ z: Float = 0) -> SIMD3<Float> {
                    tilt.act([x, y * side, z]) + [bank, 0, 0]
                }
                mesh.tube(p(0, 0.036), p(0, start), 0.018, 0.012, .silver)
                mesh.box(p(0, middle), [width, length, 0.008], .blanket, tilt)
                for x in [-width / 2, width / 2] {
                    mesh.beam(p(0, 0.054), p(x * 0.83, start), 0.008, .gold)
                    mesh.box(p(x, middle), [0.006, length + 0.01, 0.012], .gold, tilt)
                }
                for boundary in [start, start + length] {
                    mesh.box(p(0, boundary), [width + 0.014, 0.012, 0.016], .gold, tilt)
                }
                let cellWidth = (width - 0.013) / 8
                let cellHeight = (length - 0.024) / 16
                for row in 0..<16 {
                    let y = start + 0.012 + (Float(row) + 0.5) * cellHeight
                    for column in 0..<8 {
                        let x = (Float(column) - 3.5) * cellWidth
                        let a = (cellWidth - 0.0015) / 2
                        let b = (cellHeight - 0.0018) / 2
                        let tint = (row * 3 + column * 7 + row / 4) % cells.count
                        for face: Float in [-1, 1] {
                            let z = face * 0.0044
                            let corners = [p(x - a, y - b, z), p(x + a, y - b, z), p(x + a, y + b, z), p(x - a, y + b, z)]
                            mesh.quad(face == side ? corners : corners.reversed(), cells[(tint + (face == 1 ? 0 : 1)) % cells.count])
                        }
                    }
                }
                mesh.box(p(0, middle, -0.01), [0.008, length, 0.009], .silver, tilt)
            }
        }
        for side: Float in [-1, 1] {
            let rotation = simd_quatf(angle: -0.28, axis: [1, 0, 0]) * simd_quatf(angle: side * 0.24, axis: [0, 1, 0])
            let base = SIMD3<Float>(side * 0.405, -0.041, -0.025)
            func p(_ x: Float, _ y: Float, _ z: Float) -> SIMD3<Float> { base + rotation.act([x, y, z]) }
            mesh.beam(p(0, 0, 0), p(0, -0.28, 0), 0.017, .silver)
            for panel in 0..<3 {
                let y = -0.085 - Float(panel) * 0.075
                mesh.box(p(0, y, 0), [0.137, 0.07, 0.009], .white, rotation)
                for rib: Float in [-0.022, 0, 0.022] {
                    mesh.box(p(0, y + rib, 0.006), [0.131, 0.004, 0.003], .silver, rotation)
                }
            }
        }
    }

    private static func addModules(to mesh: inout StationMesh) {
        mesh.box([0, 0, 0.10], [0.153, 0.12, 0.114], .silver)
        mesh.cabin([0, -0.083, 0.155], [0, 0.119, 0.155], 0.104)
        mesh.cabin([0, -0.28, 0.159], [0, -0.062, 0.159], 0.091)
        mesh.cabin([0, -0.395, 0.168], [0, -0.265, 0.168], 0.083)
        mesh.cabin([0, 0.105, 0.157], [0, 0.292, 0.157], 0.078)
        mesh.cabin([0, 0.278, 0.164], [0, 0.456, 0.171], 0.068, .silver)
        mesh.cabin([0, -0.225, 0.157], [0.326, -0.225, 0.191], 0.073)
        mesh.cabin([-0.289, -0.248, 0.157], [0, -0.229, 0.172], 0.061)
        mesh.cabin([0.053, 0.033, 0.159], [0.26, 0.032, 0.172], 0.074)
        mesh.cabin([-0.168, 0.012, 0.145], [0, 0.012, 0.146], 0.067, .silver)
        mesh.box([0.37, -0.221, 0.188], [0.137, 0.058, 0.094], .silver)
        for x: Float in [0.334, 0.374, 0.413] {
            mesh.box([x, -0.215, 0.242], [0.027, 0.044, 0.027], .white)
            mesh.box([x, -0.216, 0.257], [0.018, 0.032, 0.005], .shadow)
        }
    }

    private static func addCupola(to mesh: inout StationMesh) {
        let origin = SIMD3<Float>(0.190, 0.034, 0.211)
        let near = origin + [0, 0, 0.026]
        let far = origin + [0, 0, 0.09]
        mesh.tube(origin, near, 0.06, 0.083, .silver, sides: 6)
        for index in 0..<6 {
            let a = Float(index) * .pi / 3 + .pi / 6
            let b = a + .pi / 3
            let ra = SIMD3<Float>(cos(a), sin(a), 0)
            let rb = SIMD3<Float>(cos(b), sin(b), 0)
            let corners = [near + ra * 0.083, near + rb * 0.083, far + rb * 0.055, far + ra * 0.055]
            mesh.quad(corners, .white)
            let middle = corners.reduce(.zero, +) / 4
            let lift = (ra + rb + [0, 0, 1]) * 0.001
            mesh.quad(corners.map { middle + ($0 - middle) * 0.78 + lift }, .window)
        }
        mesh.tube(far, far + [0, 0, 0.007], 0.055, 0.055, .white, sides: 18)
        mesh.tube(far + [0, 0, 0.006], far + [0, 0, 0.011], 0.044, 0.044, .window, sides: 18)
    }

    private static func addVisitingCraft(to mesh: inout StationMesh) {
        let nose = SIMD3<Float>(0, -0.392, 0.175)
        let base = SIMD3<Float>(-0.035, -0.593, 0.221)
        let join = nose + (base - nose) * 0.25
        mesh.tube(nose, join, 0.034, 0.045, .shadow)
        mesh.profile(join, base, [[0, 0], [0, 0.044], [0.21, 0.053], [0.74, 0.083], [1, 0.079], [1, 0]], .white)
        mesh.tube(base, base + [0, -0.014, 0.003], 0.079, 0.073, .shadow)
        for x: Float in [-0.032, 0.001] {
            mesh.box([x, -0.477, 0.251], [0.019, 0.027, 0.007], .window,
                     simd_quatf(angle: -0.15, axis: [0, 0, 1]))
        }

        mesh.tube([0, 0.44, 0.169], [-0.006, 0.481, 0.177], 0.027, 0.037, .gold)
        mesh.cabin([-0.006, 0.476, 0.178], [-0.013, 0.549, 0.191], 0.046, .silver)
        mesh.tube([-0.012, 0.547, 0.19], [-0.022, 0.647, 0.223], 0.039, 0.056, .shadow)
        for side: Float in [-1, 1] {
            let x = -0.022 + side * 0.104
            mesh.box([x, 0.618, 0.210], [0.161, 0.013, 0.014], .gold)
            mesh.box([x + side * 0.031, 0.618, 0.21], [0.116, 0.046, 0.012], .blanket)
            for panel in -2...2 {
                mesh.box([x + side * 0.032 + Float(panel) * 0.022, 0.618, 0.218], [0.019, 0.038, 0.005], .solarC)
            }
        }
    }

    private static func addRobotics(to mesh: inout StationMesh) {
        let joints: [SIMD3<Float>] = [[-0.22, -0.03, 0.116], [-0.302, 0.106, 0.134],
                                      [-0.262, 0.248, 0.200], [-0.147, 0.293, 0.241]]
        for (start, end) in zip(joints, joints.dropFirst()) {
            let delta = end - start
            mesh.tube(start, end, 0.009, 0.009, .shadow, sides: 10)
            mesh.tube(start + delta * 0.16, start + delta * 0.85, 0.014, 0.013, .white, sides: 10)
        }
        for joint in joints {
            mesh.tube(joint - [0, 0, 0.019], joint + [0, 0, 0.02], 0.023, 0.022, .silver, sides: 12)
        }
        let foot = SIMD3<Float>(0.115, 0.178, 0.168)
        let tip = SIMD3<Float>(0.186, 0.237, 0.231)
        mesh.tube([0.038, 0.155, 0.147], foot, 0.008, 0.008, .silver, sides: 10)
        mesh.profile(foot, tip, [[0, 0], [0.12, 0.015], [0.26, 0.032], [0.50, 0.047],
                                 [0.55, 0.047], [0.43, 0.028], [0.35, 0.0]], .white)
        mesh.tube(foot + (tip - foot) * 0.34, tip, 0.005, 0.004, .gold, sides: 8)
    }
}

private enum StationFinish: Int, CaseIterable {
    case white, silver, shadow, gold, blanket, window, solarA, solarB, solarC, solarD

    var hex: UInt32 {
        switch self {
        case .white: 0xe7eef4
        case .silver: 0x9caab9
        case .shadow: 0x435268
        case .gold: 0xc89252
        case .blanket: 0x172b52
        case .window: 0x28608a
        case .solarA: 0x264f96
        case .solarB: 0x2659a8
        case .solarC: 0x2d61b5
        case .solarD: 0x376cc1
        }
    }

    @MainActor var material: PhysicallyBasedMaterial {
        let color = SolarArt.color(hex)
        var material = PhysicallyBasedMaterial()
        material.baseColor = .init(tint: color)
        material.metallic = .init(floatLiteral: self == .window ? 0.22 : 0.13)
        material.roughness = .init(floatLiteral: self == .window ? 0.25 : 0.66)
        material.emissiveColor = .init(color: color)
        material.emissiveIntensity = rawValue >= Self.blanket.rawValue ? 0.19 : 0.08
        return material
    }
}

private struct StationMesh {
    private var vertices: [SIMD3<Float>] = []
    private var normals: [SIMD3<Float>] = []
    private var indices: [UInt32] = []
    private var finishes: [UInt32] = []

    mutating func quad(_ points: [SIMD3<Float>], _ finish: StationFinish) {
        let vector = simd_cross(points[1] - points[0], points[3] - points[0])
        let length = simd_length(vector)
        guard length > 0 else { return }
        let base = UInt32(vertices.count)
        vertices.append(contentsOf: points)
        normals.append(contentsOf: Array(repeating: vector / length, count: 4))
        indices.append(contentsOf: [base, base + 1, base + 2, base, base + 2, base + 3])
        let material = UInt32(finish.rawValue)
        finishes.append(contentsOf: [material, material])
    }

    mutating func box(_ at: SIMD3<Float>, _ size: SIMD3<Float>, _ finish: StationFinish,
                      _ rotation: simd_quatf = .init(angle: 0, axis: [0, 1, 0])) {
        let signs: [SIMD3<Float>] = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
                                      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]
        let points = signs.map { at + rotation.act($0 * size * 0.5) }
        let faces = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [3, 7, 6, 2], [1, 2, 6, 5], [0, 4, 7, 3]]
        for face in faces { quad(face.map { points[$0] }, finish) }
    }

    mutating func beam(_ from: SIMD3<Float>, _ to: SIMD3<Float>, _ width: Float, _ finish: StationFinish) {
        let delta = to - from
        let length = simd_length(delta)
        guard length > 0 else { return }
        box((to + from) / 2, [width, length, width], finish, simd_quatf(from: [0, 1, 0], to: delta / length))
    }

    mutating func tube(_ from: SIMD3<Float>, _ to: SIMD3<Float>, _ start: Float, _ end: Float,
                       _ finish: StationFinish, sides: Int = 16) {
        profile(from, to, [[0, 0], [0, start], [1, end], [1, 0]], finish, sides: sides)
    }

    mutating func cabin(_ from: SIMD3<Float>, _ to: SIMD3<Float>, _ radius: Float, _ finish: StationFinish = .white) {
        let delta = to - from
        let profilePoints: [SIMD2<Float>] = [[0, 0], [0, radius * 0.58], [0.15, radius * 0.91], [0.23, radius],
                                            [0.77, radius], [0.88, radius * 0.94], [1, radius * 0.59], [1, 0]]
        profile(from, to, profilePoints, finish, sides: 22)
        for t: Float in [0.20, 0.79] {
            tube(from + delta * t, from + delta * (t + 0.026), radius * 1.01, radius * 1.01, .silver, sides: 22)
        }
        let angle = simd_quatf(from: [0, 1, 0], to: simd_normalize(delta))
        for index in 0..<4 {
            let a = Float(index) * .pi / 2 + 0.14
            let rail = angle.act([cos(a) * radius, 0, sin(a) * radius])
            beam(from + delta * 0.29 + rail, from + delta * 0.72 + rail, 0.007, .silver)
        }
    }

    mutating func profile(_ from: SIMD3<Float>, _ to: SIMD3<Float>, _ outline: [SIMD2<Float>],
                          _ finish: StationFinish, sides: Int = 20) {
        let delta = to - from
        let length = simd_length(delta)
        guard length > 0 else { return }
        let rotation = simd_quatf(from: [0, 1, 0], to: delta / length)
        for index in 0..<sides {
            let a = Float(index) * 2 * .pi / Float(sides)
            let b = Float(index + 1) * 2 * .pi / Float(sides)
            func at(_ step: SIMD2<Float>, _ angle: Float) -> SIMD3<Float> {
                from + rotation.act([cos(angle) * step.y, step.x * length, sin(angle) * step.y])
            }
            for (lower, upper) in zip(outline, outline.dropFirst()) {
                let points = [at(lower, a), at(upper, a), at(upper, b), at(lower, b)]
                if lower.y == 0 {
                    quad([points[0], points[1], points[2], points[2]], finish)
                } else {
                    quad(points, finish)
                }
            }
        }
    }

    @MainActor func makeEntity() -> ModelEntity? {
        var descriptor = MeshDescriptor(name: "ISS structure, solar blankets and windows")
        descriptor.positions = .init(vertices)
        descriptor.normals = .init(normals)
        descriptor.primitives = .triangles(indices)
        descriptor.materials = .perFace(finishes)
        guard let mesh = try? MeshResource.generate(from: [descriptor]) else { return nil }
        return ModelEntity(mesh: mesh, materials: StationFinish.allCases.map(\.material))
    }
}
