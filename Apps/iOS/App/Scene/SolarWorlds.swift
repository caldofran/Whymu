import RealityKit
import UIKit
import simd

struct WorldStyle {
    let id: String
    let map: String
    let radius: Float
    let distance: Float
    let semimajorAxis: Float
    let tint: UInt32
    var parent: String? = nil
    var tilt: Float = 0
    var longitude: Float = 0
    var atmosphere: UInt32? = nil

    // The compressed view uses the same display proportions as the web map.
    static let all: [Self] = [
        .init(id: "Sun", map: "sun", radius: 0.73, distance: 0, semimajorAxis: 0,
              tint: 0xffc15e, tilt: -0.12),
        .init(id: "Mercury", map: "mercury", radius: 0.15, distance: 1.46, semimajorAxis: 0.387,
              tint: 0xf3dcc8, longitude: 0.45),
        .init(id: "Venus", map: "venus_atmosphere", radius: 0.25, distance: 2.24, semimajorAxis: 0.723,
              tint: 0xffe6c6, tilt: -0.04, longitude: 0.45, atmosphere: 0xffc886),
        .init(id: "Earth", map: "earth_daymap", radius: 0.29, distance: 3.05, semimajorAxis: 1,
              tint: 0xebf8ff, tilt: -0.23, longitude: -1.48, atmosphere: 0x4ab6ff),
        .init(id: "Mars", map: "mars", radius: 0.20, distance: 3.85, semimajorAxis: 1.524,
              tint: 0xffd5ba, tilt: -0.22, atmosphere: 0xffa275),
        .init(id: "Jupiter", map: "jupiter", radius: 0.62, distance: 5.28, semimajorAxis: 5.203,
              tint: 0xffebdc, tilt: -0.055, longitude: -0.7, atmosphere: 0xffcaa3),
        .init(id: "Saturn", map: "saturn", radius: 0.50, distance: 6.48, semimajorAxis: 9.537,
              tint: 0xffe6c9, tilt: -0.42, longitude: 0.6, atmosphere: 0xffdeac),
        .init(id: "Uranus", map: "uranus", radius: 0.31, distance: 7.51, semimajorAxis: 19.19,
              tint: 0xc5fcff, tilt: -1.427, atmosphere: 0x8df5ff),
        .init(id: "Neptune", map: "neptune", radius: 0.30, distance: 8.55, semimajorAxis: 30.07,
              tint: 0xbbd8ff, tilt: -0.24, longitude: 0.25, atmosphere: 0x678fff),
        .init(id: "Pluto", map: "pluto", radius: 0.10, distance: 9.66, semimajorAxis: 39.48,
              tint: 0xffe1c8, longitude: -1.55),
        .init(id: "Moon", map: "moon", radius: 0.08, distance: 0.65, semimajorAxis: 0.00257,
              tint: 0xe9e9eb, parent: "Earth", tilt: -0.08, longitude: -1.57),
        .init(id: "Io", map: "io", radius: 0.07, distance: 0.87, semimajorAxis: 0.00282,
              tint: 0xffe5a1, parent: "Jupiter"),
        .init(id: "Europa", map: "europa", radius: 0.07, distance: 1.20, semimajorAxis: 0.00449,
              tint: 0xfff8ef, parent: "Jupiter"),
        .init(id: "Ganymede", map: "ganymede", radius: 0.10, distance: 1.58, semimajorAxis: 0.00716,
              tint: 0xe9decf, parent: "Jupiter"),
        .init(id: "Callisto", map: "callisto", radius: 0.09, distance: 2, semimajorAxis: 0.01259,
              tint: 0xe6d7cd, parent: "Jupiter"),
    ]
}

@MainActor
final class SolarWorld {
    let style: WorldStyle
    let entity = Entity()
    let orbit = ModelEntity()
    var orbitDate: Date?
    var orbitScale: Float = 0
    var orbitWidth: Float = 0
    var lastSpin: Date?
    private let surface: ModelEntity
    private let rotor = Entity()
    private var glow: ModelEntity?
    private var clouds: ModelEntity?

    init(_ style: WorldStyle, sphere: MeshResource, quad: MeshResource) {
        self.style = style
        surface = ModelEntity(mesh: sphere)
        entity.name = style.id
        let axis = Entity()
        axis.orientation = simd_quatf(angle: style.tilt, axis: [0, 0, 1])
        if style.id == "Saturn" {
            axis.orientation *= simd_quatf(angle: 0.11, axis: [1, 0, 0])
            axis.addChild(Self.makeRings())
        }
        entity.addChild(axis)
        axis.addChild(rotor)
        rotor.addChild(surface)
        applyTexture(nil)

        if style.id == "Sun" || style.atmosphere != nil {
            let halo = Self.makeGlow(style: style, quad: quad)
            glow = halo
            entity.addChild(halo)
        }
        if style.id == "Earth" {
            let cloudShell = ModelEntity()
            cloudShell.scale = .init(repeating: 1.009)
            clouds = cloudShell
            rotor.addChild(cloudShell)
            Task { [weak cloudShell] in
                guard let material = await Self.cloudMaterial() else { return }
                cloudShell?.model = ModelComponent(mesh: sphere, materials: [material])
            }
        }

        if let url = SolarArt.mapURL(style.map) {
            Task { @MainActor [weak self] in
                let texture = try? await TextureResource(contentsOf: url)
                self?.applyTexture(texture)
            }
        }
    }

    func rotate(_ angle: Float) {
        rotor.orientation = simd_quatf(angle: style.longitude + angle, axis: [0, 1, 0])
        // The extra drift is illustrative and follows the simulation clock.
        clouds?.orientation = simd_quatf(angle: angle * 0.07, axis: [0, 1, 0])
    }

    func faceGlow(towards orientation: simd_quatf) {
        glow?.orientation = orientation
        glow?.position = orientation.act([0, 0, -0.28])
    }

    private func applyTexture(_ texture: TextureResource?) {
        if style.id == "Sun" {
            var material = SolarArt.unlitTemplate
            material.color = .init(tint: texture == nil ? SolarArt.color(style.tint) : .white,
                                   texture: texture.map { .init($0) })
            surface.model?.materials = [material]
        } else {
            var material = SolarArt.surfaceTemplate
            material.baseColor = .init(tint: SolarArt.color(style.tint), texture: texture.map { .init($0) })
            material.roughness = .init(floatLiteral: style.id == "Earth" ? 0.72 : 0.91)
            material.specular = .init(floatLiteral: 0.18)
            material.emissiveColor = .init(color: SolarArt.color(0xb9c6ed), texture: texture.map { .init($0) })
            material.emissiveIntensity = 0.065
            surface.model?.materials = [material]
        }
    }

    // Keep the transform live while the CPU generates the pixels off the main actor.
    private static func makeGlow(style: WorldStyle, quad: MeshResource) -> ModelEntity {
        let extent: Float = style.id == "Sun" ? 1.78 : 1.09
        let glow = ModelEntity()
        glow.scale = .init(repeating: extent * 2)
        Task { [weak glow] in
            guard let image = await glowImage(style: style, extent: extent), let glow,
                  let texture = try? await TextureResource(
                    image: image, withName: "\(style.id)-glow", options: .init(semantic: .color)) else { return }
            var material = SolarArt.unlit(.white, opacity: 1, transparent: true)
            material.color = .init(tint: .white, texture: .init(texture))
            glow.model = ModelComponent(mesh: quad, materials: [material])
        }
        return glow
    }

    @concurrent private static func glowImage(style: WorldStyle, extent: Float) async -> CGImage? {
        let sun = style.id == "Sun"
        let size = sun ? 384 : 144
        let color = style.atmosphere ?? 0xff8536
        return SolarArt.image(width: size, height: size) { x, y in
            let u = (Float(x) + 0.5) * 2 / Float(size) - 1
            let v = (Float(y) + 0.5) * 2 / Float(size) - 1
            let radius = hypot(u, v) * extent
            let height = max(radius - 1, 0)
            guard radius > 0.94, radius < extent else { return (0, 0, 0, 0) }
            if sun {
                let angle = atan2(v, u)
                let plume = pow(0.5 + 0.5 * sin(angle * 17 + 1.6 * sin(angle * 7) + height * 8), 3)
                let strands = 0.5 + 0.5 * sin(angle * 59 + 3 * sin(angle * 9 - height * 9))
                let reach = 0.035 + 0.18 * plume
                let alpha = (0.50 * exp(-height * 8) + (0.30 + strands * 0.36) * exp(-height / reach))
                    * (1 - SolarArt.smooth(0.40, 0.78, height))
                return (1, 0.26 + 0.39 * exp(-height * 13), 0.08, min(0.94, alpha))
            }
            let light = 0.44 + 0.56 * SolarArt.smooth(-1, 0.75, -u + 0.55 * v)
            let alpha = exp(-height * 29) * (1 - SolarArt.smooth(0.03, 0.09, height)) * light
            let (r, g, b) = SolarArt.channels(color)
            return (r, g, b, alpha * (style.id == "Earth" ? 0.76 : 0.34))
        }
    }

    @concurrent private static func cloudImage(url: URL) async -> CGImage? {
        guard let image = UIImage(contentsOfFile: url.path)?.cgImage else { return nil }
        let width = 1024
        let height = 512
        var pixels = [UInt8](repeating: 0, count: width * height)
        let loaded = pixels.withUnsafeMutableBytes { bytes in
            guard let context = CGContext(data: bytes.baseAddress, width: width, height: height, bitsPerComponent: 8,
                                          bytesPerRow: width, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: 0)
            else { return false }
            context.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
            return true
        }
        guard loaded else { return nil }
        return SolarArt.image(width: width, height: height) { x, y in
            let alpha = Float(pixels[y * width + x]) / 255
            return (0.96, 0.98, 1, pow(alpha, 1.45) * 0.83)
        }
    }

    private static var cachedClouds: PhysicallyBasedMaterial?

    private static func cloudMaterial() async -> PhysicallyBasedMaterial? {
        if let cachedClouds { return cachedClouds }
        guard let url = SolarArt.mapURL("earth_clouds"), let image = await cloudImage(url: url),
              let texture = try? await TextureResource(
                image: image, withName: "earth-cloud-cover", options: .init(semantic: .color)) else { return nil }
        var material = SolarArt.surfaceTemplate
        material.baseColor = .init(tint: .white, texture: .init(texture))
        material.roughness = .init(floatLiteral: 1)
        material.blending = .transparent(opacity: .init(floatLiteral: 1))
        cachedClouds = material
        return material
    }

    private static func makeRings() -> ModelEntity {
        let inner: Float = 1.10
        let outer: Float = 2.38
        var ringMesh = MeshDescriptor(name: "Saturn's rings")
        var points: [SIMD3<Float>] = []
        var uv: [SIMD2<Float>] = []
        var triangles: [UInt32] = []
        for step in 0...192 {
            let angle = Float(step) * 2 * .pi / 192
            let radial = SIMD3<Float>(cos(angle), 0, sin(angle))
            points.append(contentsOf: [radial * inner, radial * outer])
            uv.append(contentsOf: [[0, 0.5], [1, 0.5]])
            if step < 192 {
                let index = UInt32(step * 2)
                triangles.append(contentsOf: [index, index + 2, index + 1, index + 1, index + 2, index + 3])
            }
        }
        ringMesh.positions = .init(points)
        ringMesh.normals = .init(Array(repeating: [0, 1, 0], count: points.count))
        ringMesh.textureCoordinates = .init(uv)
        ringMesh.primitives = .triangles(triangles)
        guard let mesh = try? MeshResource.generate(from: [ringMesh]) else { return ModelEntity() }

        let rings = SolarArt.texture(width: 1024, height: 2, name: "saturn-ring-profile") { x, _ in
            let radius = inner + (outer - inner) * Float(x) / 1023
            func band(_ start: Float, _ end: Float, feather: Float) -> Float {
                SolarArt.smooth(start, start + feather, radius) - SolarArt.smooth(end - feather, end, radius)
            }
            let dust = band(1.11, 1.24, feather: 0.021) * 0.12
            let c = band(1.23, 1.53, feather: 0.023) * 0.36
            let b = band(1.52, 1.95, feather: 0.016) * 0.92
            let a = band(2.018, 2.275, feather: 0.012) * 0.76
            let divisions = 0.67 * band(2.206, 2.218, feather: 0.003) + 0.51 * band(2.253, 2.262, feather: 0.003)
            let f = band(2.324, 2.343, feather: 0.007) * 0.35
            let bands = 0.11 * sin(radius * 38 + 0.3) + 0.10 * sin(radius * 137 + 2)
                + 0.09 * sin(radius * 281 + 0.4) + 0.075 * sin(radius * 460 + 1.8)
            let light = 0.77 + bands * 0.46 + 0.087 * sin((radius - 0.5) * 12)
            let density = min(1, dust + c + b + a * (1 - divisions) + f)
            return (light, light * 0.88, light * 0.72, density * (0.91 + bands * 0.32))
        }
        var material = SolarArt.surfaceTemplate
        material.faceCulling = .none
        material.baseColor = .init(tint: .white, texture: rings.map { .init($0) })
        material.emissiveColor = .init(color: SolarArt.color(0xffe3c2), texture: rings.map { .init($0) })
        material.emissiveIntensity = 0.21
        material.roughness = .init(floatLiteral: 0.85)
        material.blending = .transparent(opacity: .init(floatLiteral: 1))
        return ModelEntity(mesh: mesh, materials: [material])
    }
}

@MainActor
enum SolarArt {
    // Both materials are value types. Copy a template instead of looking up RealityKit
    // resources for every orbit segment, planet and station component.
    static let surfaceTemplate = PhysicallyBasedMaterial()
    static let unlitTemplate = UnlitMaterial(applyPostProcessToneMap: false)

    nonisolated static func mapURL(_ name: String) -> URL? {
        #if targetEnvironment(simulator)
        let ext = "png"
        #else
        let ext = "jpg"
        #endif
        return Bundle.main.url(forResource: name, withExtension: ext, subdirectory: "maps")
    }

    static func asset(_ name: String, extension ext: String, subdirectory: String? = nil) -> URL? {
        Bundle.main.url(forResource: name, withExtension: ext, subdirectory: subdirectory)
            ?? Bundle.main.url(forResource: name, withExtension: ext)
    }

    nonisolated static func channels(_ hex: UInt32) -> (Float, Float, Float) {
        (Float(hex >> 16 & 255) / 255, Float(hex >> 8 & 255) / 255, Float(hex & 255) / 255)
    }

    static func color(_ hex: UInt32) -> UIColor {
        let (r, g, b) = channels(hex)
        return .init(red: CGFloat(r), green: CGFloat(g), blue: CGFloat(b), alpha: 1)
    }

    nonisolated static func smooth(_ low: Float, _ high: Float, _ value: Float) -> Float {
        let t = min(1, max(0, (value - low) / (high - low)))
        return t * t * (3 - 2 * t)
    }

    static func texture(width: Int, height: Int, name: String,
                        pixel: (Int, Int) -> (Float, Float, Float, Float)) -> TextureResource? {
        guard let image = image(width: width, height: height, pixel: pixel) else { return nil }
        return try? TextureResource(image: image, withName: name, options: .init(semantic: .color))
    }

    nonisolated static func image(width: Int, height: Int,
                                  pixel: (Int, Int) -> (Float, Float, Float, Float)) -> CGImage? {
        var bytes = [UInt8](repeating: 0, count: width * height * 4)
        for y in 0..<height {
            for x in 0..<width {
                let (r, g, b, a) = pixel(x, y)
                let offset = (y * width + x) * 4
                bytes[offset] = UInt8(clamping: Int(r * a * 255))
                bytes[offset + 1] = UInt8(clamping: Int(g * a * 255))
                bytes[offset + 2] = UInt8(clamping: Int(b * a * 255))
                bytes[offset + 3] = UInt8(clamping: Int(a * 255))
            }
        }
        guard let provider = CGDataProvider(data: Data(bytes) as CFData),
              let space = CGColorSpace(name: CGColorSpace.sRGB),
              let image = CGImage(width: width, height: height, bitsPerComponent: 8, bitsPerPixel: 32,
                                  bytesPerRow: width * 4, space: space,
                                  bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.premultipliedLast.rawValue),
                                  provider: provider, decode: nil, shouldInterpolate: true, intent: .defaultIntent)
        else { return nil }
        return image
    }

    static func unlit(_ color: UIColor, opacity: Float = 1, transparent: Bool = false) -> UnlitMaterial {
        var material = SolarArt.unlitTemplate
        material.color = .init(tint: color)
        material.faceCulling = .none
        if transparent || opacity < 1 {
            material.writesDepth = false
            material.blending = .transparent(opacity: .init(floatLiteral: opacity))
        }
        return material
    }

    static func quad() -> MeshResource {
        .generatePlane(width: 1, height: 1)
    }
}
