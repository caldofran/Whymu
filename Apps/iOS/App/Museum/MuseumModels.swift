import ImageIO
import Metal
import SceneKit
import UIKit

// Two catalogue views of the original wooden demonstrations. Bake at first
// visit so the lobby never runs a display link or keeps a renderer mounted.
@MainActor
enum MuseumPreviews {
    private static let orbit = snapshot(room: .orbita)
    private static let anatomy = snapshot(room: .anatomy)

    static func image(for room: MuseumRoom) -> UIImage {
        switch room {
        case .orbita: orbit
        case .anatomy: anatomy
        }
    }

    static let kingfisher: UIImage = {
        let model = PliegueModel()
        return render(model.stage, size: CGSize(width: 212, height: 160))
    }()

    private static func snapshot(room: MuseumRoom) -> UIImage {
        let stage = MuseumStage(background: room.backdrop, shadowSize: CGSize(width: 5.85, height: 3.64),
                                camera: [2.5, 3.85, 8.0], target: [0, 1.08, 0],
                                fieldOfView: 30)
        let model = SCNNode()
        stage.scene.rootNode.addChildNode(model)
        plinth(on: model)
        switch room {
        case .orbita: orrery(on: model)
        case .anatomy: arm(on: model)
        }
        return render(stage, size: CGSize(width: 820, height: 560))
    }

    private static func render(_ stage: MuseumStage, size: CGSize) -> UIImage {
        let renderer = SCNRenderer(device: MTLCreateSystemDefaultDevice(), options: nil)
        renderer.scene = stage.scene
        renderer.pointOfView = stage.camera
        return renderer.snapshot(atTime: 0, with: size, antialiasingMode: .multisampling4X)
    }

    private static func plinth(on model: SCNNode) {
        let side = MuseumMaterial.texture(woodGrain, roughness: 0.63)
        let end = MuseumMaterial.color(0xb77a41)
        let top = MuseumMaterial.texture(woodGrain, roughness: 0.74)
        let base = SCNBox(width: 4.65, height: 0.31, length: 2.64, chamferRadius: 0.12)
        base.materials = [side, end, side, end, top, end]
        model.addChildNode(MuseumNode.make(base, at: [0, 0.179, 0]))

        for (height, tint): (Float, UInt32) in [(0.064, 0x86552f), (0.100, 0xd9a365), (0.282, 0xe9bd83)] {
            let rim = SCNBox(width: 4.68, height: 0.037, length: 2.68, chamferRadius: 0.018)
            model.addChildNode(MuseumNode.make(rim, tint: tint, at: [0, height, 0]))
        }
        let foot = SCNCylinder(radius: 0.16, height: 0.06)
        for x: Float in [-1.86, 1.86] {
            for z: Float in [-0.97, 0.97] {
                model.addChildNode(MuseumNode.make(foot, tint: 0x694a32, at: [x, 0.03, z]))
                model.addChildNode(MuseumNode.make(SCNCylinder(radius: 0.073, height: 0.025),
                                                   tint: 0xd5aa60, at: [x, 0.344, z], metal: 0.54))
            }
        }
    }

    private static func orrery(on model: SCNNode) {
        let sun: SIMD3<Float> = [-1.35, 1.23, -0.07]
        let earth: SIMD3<Float> = [0.61, 1.29, -0.17]
        let moon: SIMD3<Float> = [1.73, 1.12, 0.15]
        podium(on: model, below: sun, radius: 0.28)
        podium(on: model, below: earth, radius: 0.23)
        podium(on: model, below: moon, radius: 0.15)

        let sunGlobe = globe(map: "sun", radius: 0.64, at: sun, fallback: 0xffb93c)
        sunGlobe.geometry?.firstMaterial?.emission.contents = MuseumMaterial.uiColor(0x532500)
        model.addChildNode(sunGlobe)
        let earthGlobe = globe(map: "earth_daymap", radius: 0.61, at: earth, fallback: 0x407cb6)
        earthGlobe.eulerAngles = SCNVector3(0, -0.97, 0.23)
        model.addChildNode(earthGlobe)
        model.addChildNode(globe(map: "moon", radius: 0.23, at: moon, fallback: 0xb7b4ab))

        let path = SCNTorus(ringRadius: 1.12, pipeRadius: 0.027)
        let ring = MuseumNode.make(path, tint: 0xc49945, at: [earth.x, 0.88, earth.z], metal: 0.45)
        ring.eulerAngles.z = -0.11
        model.addChildNode(ring)
        let track = MuseumNode.rod(from: [-1.35, 0.51, -0.07], to: [0.61, 0.51, -0.17], radius: 0.052,
                                   tint: 0xac7537, metal: 0.39)
        model.addChildNode(track)
    }

    private static func podium(on model: SCNNode, below ball: SIMD3<Float>, radius: CGFloat) {
        model.addChildNode(MuseumNode.make(SCNCylinder(radius: radius, height: 0.105),
                                           tint: 0xb98d56, at: [ball.x, 0.386, ball.z], metal: 0.42))
        model.addChildNode(MuseumNode.make(SCNCylinder(radius: radius * 0.66, height: 0.084),
                                           tint: 0xe3bd71, at: [ball.x, 0.478, ball.z], metal: 0.5))
        model.addChildNode(MuseumNode.rod(from: [ball.x, 0.51, ball.z], to: ball, radius: Float(radius * 0.23),
                                         tint: 0xc6984f, metal: 0.57))
    }

    private static func globe(map: String, radius: CGFloat, at point: SIMD3<Float>, fallback: UInt32) -> SCNNode {
        let sphere = SCNSphere(radius: radius)
        sphere.segmentCount = 64
        if let url = SolarArt.mapURL(map),
           let source = CGImageSourceCreateWithURL(url as CFURL, nil),
           let image = CGImageSourceCreateThumbnailAtIndex(source, 0, [
               kCGImageSourceCreateThumbnailFromImageAlways: true,
               kCGImageSourceThumbnailMaxPixelSize: 600,
           ] as CFDictionary) {
            sphere.firstMaterial = MuseumMaterial.texture(UIImage(cgImage: image), roughness: 0.75)
        } else {
            sphere.firstMaterial = MuseumMaterial.color(fallback)
        }
        return MuseumNode.make(sphere, at: point)
    }

    private static func arm(on model: SCNNode) {
        let shoulder: SIMD3<Float> = [-1.5, 1.15, 0]
        let elbow: SIMD3<Float> = [0.47, 1.02, 0.02]
        let wrist: SIMD3<Float> = [0.94, 2.24, -0.03]
        let ivory: UInt32 = 0xffe6bf
        podium(on: model, below: shoulder, radius: 0.29)
        podium(on: model, below: elbow, radius: 0.19)
        model.addChildNode(MuseumNode.rod(from: shoulder, to: elbow, radius: 0.21, tint: ivory))
        model.addChildNode(MuseumNode.rod(from: elbow + [0.03, 0, 0.15], to: wrist + [-0.08, 0, 0.10],
                                         radius: 0.13, tint: ivory))
        model.addChildNode(MuseumNode.rod(from: elbow + [0.18, 0, -0.16], to: wrist + [0.10, 0, -0.13],
                                         radius: 0.105, tint: ivory))
        let upper = MuseumNode.ellipsoid(tint: 0xba4434, at: [-0.67, 1.34, 0.12], scale: [0.90, 0.33, 0.32])
        upper.eulerAngles.z = -0.12
        model.addChildNode(upper)
        let lower = MuseumNode.ellipsoid(tint: 0xd0694b, at: [0.77, 1.62, -0.13], scale: [0.19, 0.57, 0.23])
        lower.eulerAngles.z = -0.31
        model.addChildNode(lower)
        for fiber in 0..<4 {
            let step = Float(fiber) * 0.038
            let highlight = MuseumNode.ellipsoid(
                tint: fiber.isMultiple(of: 2) ? 0xd6674f : 0xa64032,
                at: [-0.71, 1.23 + step, 0.404 + step * 0.17], scale: [0.51, 0.013, 0.018])
            highlight.eulerAngles.z = -0.14
            model.addChildNode(highlight)
        }
        model.addChildNode(MuseumNode.ellipsoid(tint: 0xe0b68a, at: shoulder, scale: [0.31, 0.36, 0.36]))
        model.addChildNode(MuseumNode.ellipsoid(tint: 0xffdfac, at: elbow, scale: [0.27, 0.26, 0.25]))
        let washer = MuseumNode.make(SCNCylinder(radius: 0.179, height: 0.068), tint: 0xe3af52,
                                     at: elbow + [0, 0, 0.228], metal: 0.63)
        washer.eulerAngles.x = .pi / 2
        model.addChildNode(washer)
        let fastener = MuseumNode.make(SCNCylinder(radius: 0.067, height: 0.07), tint: 0x8c562a,
                                       at: elbow + [0, 0, 0.265], metal: 0.55)
        fastener.eulerAngles.x = .pi / 2
        model.addChildNode(fastener)
        let palm = MuseumNode.ellipsoid(tint: 0xffdca9, at: wrist + [0.035, 0.13, 0.03], scale: [0.22, 0.245, 0.13])
        palm.eulerAngles.z = -0.29
        model.addChildNode(palm)
        for digit in 0..<4 {
            let x = 0.84 + Float(digit) * 0.086
            let y: Float = 2.56 + (digit == 1 || digit == 2 ? 0.025 : 0)
            model.addChildNode(MuseumNode.ellipsoid(tint: 0xf6cb96, at: [x, y, 0.06],
                                                    scale: [0.054, 0.14, 0.065]))
        }
        let thumb = MuseumNode.ellipsoid(tint: 0xeebc83, at: [1.18, 2.41, 0.16], scale: [0.07, 0.15, 0.065])
        thumb.eulerAngles.z = 0.48
        model.addChildNode(thumb)
    }

    private static let woodGrain: UIImage = {
        let size = CGSize(width: 512, height: 160)
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        return UIGraphicsImageRenderer(size: size, format: format).image { drawing in
            MuseumMaterial.uiColor(0xc49360).setFill()
            drawing.fill(CGRect(origin: .zero, size: size))
            let context = drawing.cgContext
            for line in 0..<130 {
                let center = Double(line) * 1.26
                let spread = Double((line * 61) % 13) / 10 + 0.6
                let phase = Double(line / 5) * 0.36
                let tint: UInt32 = line.isMultiple(of: 4) ? 0xfce6af : 0x734823
                context.setStrokeColor(MuseumMaterial.uiColor(tint).withAlphaComponent(
                    CGFloat((line * 17) % 15 + 5) / 100).cgColor)
                context.setLineWidth(line.isMultiple(of: 5) ? 2 : 0.58)
                for step in 0...64 {
                    let x = Double(step) * 8
                    let y = center + spread * sin(x / 53 + phase) + 2.6 * sin(x / 140 + phase)
                    let point = CGPoint(x: x, y: y)
                    if step == 0 { context.move(to: point) } else { context.addLine(to: point) }
                }
                context.strokePath()
            }
        }
    }()
}

@MainActor
struct MuseumStage {
    let scene = SCNScene()
    let camera = SCNNode()
    let contact: SCNNode

    init(background: UInt32, shadowSize: CGSize, camera position: SIMD3<Float>, target: SIMD3<Float>,
         fieldOfView: CGFloat) {
        scene.background.contents = MuseumMaterial.uiColor(background)
        camera.camera = SCNCamera()
        camera.camera?.fieldOfView = fieldOfView
        camera.position = SCNVector3(position)
        scene.rootNode.addChildNode(camera)
        camera.look(at: SCNVector3(target))

        // A soft contact shadow grounds the toy without a visible backdrop edge.
        let shadowSurface = SCNPlane(width: shadowSize.width, height: shadowSize.height)
        let shadow = SCNMaterial()
        shadow.lightingModel = .constant
        shadow.diffuse.contents = Self.shadowImage
        shadow.blendMode = .alpha
        shadow.writesToDepthBuffer = false
        shadowSurface.firstMaterial = shadow
        contact = MuseumNode.make(shadowSurface, at: [0.20, -0.003, -0.15])
        contact.eulerAngles.x = -.pi / 2
        contact.renderingOrder = -1
        scene.rootNode.addChildNode(contact)

        let ambient = SCNNode()
        ambient.light = SCNLight()
        ambient.light?.type = .ambient
        ambient.light?.intensity = 420
        ambient.light?.color = MuseumMaterial.uiColor(0xe1eaff)
        scene.rootNode.addChildNode(ambient)

        let key = directionalLight(position: [-3.6, 6, 4], intensity: 1080, color: 0xffeed9)
        scene.rootNode.addChildNode(key)

        let rim = directionalLight(position: [4, 4, -4], intensity: 720, color: 0xffe6cd)
        scene.rootNode.addChildNode(rim)
    }

    private static let shadowImage: UIImage = {
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        return UIGraphicsImageRenderer(size: CGSize(width: 128, height: 128), format: format).image { drawing in
            let tint = MuseumMaterial.uiColor(0x41332c)
            let stops = [tint.withAlphaComponent(0.35), tint.withAlphaComponent(0.25), tint.withAlphaComponent(0)]
            guard let gradient = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(),
                                            colors: stops.map(\.cgColor) as CFArray,
                                            locations: [0, 0.64, 1]) else { return }
            let center = CGPoint(x: 64, y: 64)
            drawing.cgContext.drawRadialGradient(gradient, startCenter: center, startRadius: 0,
                                                  endCenter: center, endRadius: 64, options: [])
        }
    }()

    private func directionalLight(position: SIMD3<Float>, intensity: CGFloat, color: UInt32) -> SCNNode {
        let node = SCNNode()
        node.light = SCNLight()
        node.light?.type = .directional
        node.light?.intensity = intensity
        node.light?.color = MuseumMaterial.uiColor(color)
        node.position = SCNVector3(position)
        node.look(at: SCNVector3Zero)
        return node
    }
}

@MainActor
enum MuseumMaterial {
    static func uiColor(_ hex: UInt32) -> UIColor {
        SolarArt.color(hex)
    }

    static func color(_ hex: UInt32, metal: CGFloat = 0) -> SCNMaterial {
        let value = SCNMaterial()
        value.lightingModel = .physicallyBased
        value.diffuse.contents = uiColor(hex)
        value.roughness.contents = 0.67
        value.metalness.contents = metal
        return value
    }

    static func texture(_ image: UIImage, roughness: CGFloat) -> SCNMaterial {
        let result = color(0xffffff)
        result.diffuse.contents = image
        result.diffuse.mipFilter = .linear
        result.roughness.contents = roughness
        return result
    }
}

@MainActor
enum MuseumNode {
    static func make(_ geometry: SCNGeometry, tint: UInt32? = nil, at point: SIMD3<Float>,
                     metal: CGFloat = 0) -> SCNNode {
        if let tint { geometry.firstMaterial = MuseumMaterial.color(tint, metal: metal) }
        let node = SCNNode(geometry: geometry)
        node.simdPosition = point
        return node
    }

    static func ellipsoid(tint: UInt32, at point: SIMD3<Float>, scale: SIMD3<Float>) -> SCNNode {
        let node = make(SCNSphere(radius: 1), tint: tint, at: point)
        node.simdScale = scale
        return node
    }

    static func rod(from start: SIMD3<Float>, to end: SIMD3<Float>, radius: Float, tint: UInt32,
                    metal: CGFloat = 0) -> SCNNode {
        let length = simd_length(end - start)
        let capsule = SCNCapsule(capRadius: CGFloat(radius), height: CGFloat(length + 2 * radius))
        let node = make(capsule, tint: tint, at: (start + end) / 2, metal: metal)
        node.simdOrientation = simd_quatf(from: [0, 1, 0], to: simd_normalize(end - start))
        return node
    }
}
