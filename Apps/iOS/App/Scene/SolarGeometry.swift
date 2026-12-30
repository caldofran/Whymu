import RealityKit
import UIKit
import simd

@MainActor
enum SolarGeometry {
    static func backdrop(quad: MeshResource) -> ModelEntity {
        let entity = ModelEntity(mesh: quad, materials: [SolarArt.unlit(SolarArt.color(0x050817))])
        entity.position.z = -145
        Task { [weak entity] in
            guard let url = SolarArt.asset("sky", extension: "webp"),
                  let image = UIImage(contentsOfFile: url.path)?.cgImage,
                  let texture = try? await TextureResource(image: image, options: .init(semantic: .color)) else { return }
            var material = SolarArt.unlit(.white)
            material.color = .init(tint: .white, texture: .init(texture))
            entity?.model?.materials = [material]
        }
        return entity
    }

    static func orbit(points: [SIMD3<Float>], width: Float, closed: Bool = true,
                      color: UIColor = SolarArt.color(0x9ca5d7), opacity: Float = 0.48) -> ModelComponent? {
        guard points.count > 2 else { return nil }
        var path = points
        if closed, simd_distance(path[0], path[path.count - 1]) > 0.00001 { path.append(path[0]) }
        var vertices: [SIMD3<Float>] = []
        var triangles: [UInt32] = []
        let vertical: SIMD3<Float> = [0, width / 2, 0]
        for (index, point) in path.enumerated() {
            let previous = path[index == 0 ? (closed ? path.count - 2 : 0) : index - 1]
            let next = path[index == path.count - 1 ? (closed ? 1 : index) : index + 1]
            let normal = simd_cross(next - previous, vertical)
            let normalLength = simd_length(normal)
            let side: SIMD3<Float> = normalLength > 0 ? normal * (width / (2 * normalLength)) : [width / 2, 0, 0]
            vertices.append(contentsOf: [point - side, point + side, point - vertical, point + vertical])
            if index < path.count - 1 {
                let i = UInt32(index * 4)
                triangles.append(contentsOf: [i, i + 4, i + 1, i + 1, i + 4, i + 5,
                                               i + 2, i + 6, i + 3, i + 3, i + 6, i + 7])
            }
        }
        guard let mesh = mesh(name: "Orbit guide", positions: vertices, triangles: triangles) else { return nil }
        return ModelComponent(mesh: mesh, materials: [SolarArt.unlit(color, opacity: opacity)])
    }

    static func alignmentGuide() -> ModelEntity {
        var positions: [SIMD3<Float>] = []
        var triangles: [UInt32] = []
        for dash in 0..<38 {
            let near = -Float(dash) / 38
            let far = -(Float(dash) + 0.64) / 38
            let i = UInt32(positions.count)
            positions.append(contentsOf: [[-0.5, 0, near], [0.5, 0, near], [-0.5, 0, far], [0.5, 0, far],
                                          [0, -0.5, near], [0, 0.5, near], [0, -0.5, far], [0, 0.5, far]])
            triangles.append(contentsOf: [i, i + 1, i + 2, i + 1, i + 3, i + 2,
                                           i + 4, i + 5, i + 6, i + 5, i + 7, i + 6])
        }
        guard let mesh = mesh(name: "Alignment guide", positions: positions, triangles: triangles) else { return ModelEntity() }
        return ModelEntity(mesh: mesh, materials: [SolarArt.unlit(SolarArt.color(0xffdf96), opacity: 0.83)])
    }

    static func asteroids() -> ModelEntity {
        let field = ModelEntity()
        let palette: [UInt32] = [0x454052, 0x746777, 0xac968b]
        var generator = SolarRandom()
        for (group, color) in palette.enumerated() {
            var positions: [SIMD3<Float>] = []
            var triangles: [UInt32] = []
            let count = [2700, 870, 250][group]
            for _ in 0..<count {
                let theta = generator.next() * 2 * .pi
                let distance = 4.54 + (generator.next() + generator.next() - 1) * 0.40
                let center = SIMD3<Float>(cos(theta) * distance, (generator.next() - 0.5) * 0.18, sin(theta) * distance)
                let radius = 0.009 + generator.next() * 0.011
                let i = UInt32(positions.count)
                positions.append(contentsOf: [center + [radius, 0, 0], center - [radius, 0, 0],
                                              center + [0, radius, 0], center - [0, radius, 0],
                                              center + [0, 0, radius], center - [0, 0, radius]])
                triangles.append(contentsOf: [i, i + 2, i + 4, i + 4, i + 2, i + 1,
                                               i + 1, i + 2, i + 5, i + 5, i + 2, i,
                                               i, i + 4, i + 3, i + 4, i + 1, i + 3,
                                               i + 1, i + 5, i + 3, i + 5, i, i + 3])
            }
            if let mesh = mesh(name: "Asteroid belt \(group)", positions: positions, triangles: triangles) {
                field.addChild(ModelEntity(mesh: mesh, materials: [SolarArt.unlit(SolarArt.color(color))]))
            }
        }
        return field
    }

    private static func mesh(name: String, positions: [SIMD3<Float>], triangles: [UInt32]) -> MeshResource? {
        var descriptor = MeshDescriptor(name: name)
        descriptor.positions = .init(positions)
        descriptor.primitives = .triangles(triangles)
        return try? .generate(from: [descriptor])
    }
}

private struct SolarRandom {
    private var state: UInt32 = 492_941

    mutating func next() -> Float {
        state = 1_664_525 &* state &+ 1_013_904_223
        return Float(state >> 8) / 16_777_216
    }
}
