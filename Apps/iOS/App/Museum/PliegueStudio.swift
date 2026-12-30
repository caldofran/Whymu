import MetalKit
import SceneKit
import SwiftUI

struct PliegueStudio: View {
    let english: Bool
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.scenePhase) private var phase
    @Environment(\.dismiss) private var dismiss
    @State private var fold = 0.0
    @State private var replayID: UUID?

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                HStack {
                    Text("Pliegue").font(.largeTitle.bold()).accessibilityAddTraits(.isHeader)
                    Spacer(minLength: 10)
                    Button(english ? "Done" : "Listo") { dismiss() }
                        .buttonStyle(MuseumButtonStyle())
                        .accessibilityIdentifier("museum.guide.done")
                        .keyboardShortcut(.cancelAction)
                }
                PliegueCanvas(fold: fold)
                    .frame(height: 285)
                    .background(Color(uiColor: MuseumMaterial.uiColor(PliegueModel.backdrop)))
                    .clipShape(.rect(cornerRadius: 22))
                    .accessibilityHidden(true)
                Text(english ? "Unfold the paper kingfisher." : "Despliega el martín pescador de papel.")
                    .font(.headline)
                Slider(value: Binding(get: { fold }, set: setFold), in: 0...1, step: 0.025)
                    .tint(MuseumStyle.ink)
                    .frame(minHeight: 44)
                    .accessibilityLabel(english ? "Unfold paper" : "Desplegar papel")
                    .accessibilityValue(fold.formatted(.percent.precision(.fractionLength(0))))
                    .accessibilityIdentifier("museum.guide.fold")
                ViewThatFits(in: .horizontal) {
                    HStack { actions }
                    VStack(alignment: .leading) { actions }
                }
                .buttonStyle(MuseumButtonStyle())
            }
            .padding(22)
        }
        .foregroundStyle(MuseumStyle.ink)
        .background(MuseumStyle.wall.ignoresSafeArea())
        .environment(\.colorScheme, .light)
        .task(id: replayID) {
            guard replayID != nil else { return }
            await playPaperCycle()
        }
        .onChange(of: reduceMotion) {
            if reduceMotion { replayID = nil }
        }
        .onChange(of: phase) {
            if phase != .active { replayID = nil }
        }
    }

    @ViewBuilder private var actions: some View {
        Button(english ? "Bird" : "Pájaro") { setFold(0) }
            .accessibilityIdentifier("museum.guide.bird")
        Button(english ? "Sheet" : "Hoja") { setFold(1) }
            .accessibilityIdentifier("museum.guide.sheet")
        if !reduceMotion {
            Button(english ? "Paper and back" : "Papel y vuelta") { replayID = UUID() }
                .accessibilityIdentifier("museum.guide.replay")
        }
    }

    private func setFold(_ progress: Double) {
        replayID = nil
        fold = progress
    }

    private func playPaperCycle() async {
        do {
            let clock = ContinuousClock()
            let start = clock.now
            while true {
                try Task.checkCancellation()
                let elapsed = start.duration(to: clock.now).components
                let seconds = Double(elapsed.seconds) + Double(elapsed.attoseconds) / 1e18
                guard seconds < 6 else { break }
                fold = min(1, min(seconds, 6 - seconds) / 2.45)
                try await Task.sleep(for: .milliseconds(32))
            }
            fold = 0
            replayID = nil
        } catch { }
    }
}

struct PliegueCanvas: UIViewRepresentable {
    let fold: Double
    var entrance: EntrancePose?
    var onFirstFrame: (() -> Void)?
    @Environment(\.horizontalSizeClass) private var sizeClass

    func makeUIView(context: Context) -> PliegueSurface {
        let view = PliegueSurface()
        view.onFirstFrame = onFirstFrame
        return view
    }

    func updateUIView(_ uiView: PliegueSurface, context: Context) {
        SCNTransaction.begin()
        SCNTransaction.disableActions = true
        if let entrance {
            uiView.model.framePaper(entrance, side: PlieguePaper.side(for: sizeClass))
        }
        uiView.model.pose(fold: Float(fold), wingBeat: Float(entrance?.wingBeat ?? 0))
        SCNTransaction.commit()
        // The on-demand renderer must see this pose even if there is no subsequent frame.
        SCNTransaction.flush()
        uiView.setNeedsDisplay()
    }
}

// SwiftUI owns focus and animation timing. Draw only when the paper pose or size changes.
final class PliegueSurface: MTKView {
    let model = PliegueModel()
    var onFirstFrame: (() -> Void)?
    private let renderer: SCNRenderer
    private let queue: MTLCommandQueue?

    init() {
        let device = MTLCreateSystemDefaultDevice()
        renderer = SCNRenderer(device: device, options: nil)
        queue = device?.makeCommandQueue()
        super.init(frame: .zero, device: device)
        isUserInteractionEnabled = false
        isPaused = true
        enableSetNeedsDisplay = true
        isOpaque = false
        backgroundColor = .clear
        colorPixelFormat = .bgra8Unorm_srgb
        clearColor = MTLClearColorMake(0, 0, 0, 0)
        model.stage.scene.background.contents = UIColor.clear
        depthStencilPixelFormat = .depth32Float_stencil8
        if device?.supportsTextureSampleCount(4) == true { sampleCount = 4 }
        renderer.scene = model.stage.scene
        renderer.pointOfView = model.stage.camera
    }

    @available(*, unavailable)
    required convenience init(coder: NSCoder) { self.init() }

    override func draw(_ rect: CGRect) {
        guard let buffer = queue?.makeCommandBuffer(), let pass = currentRenderPassDescriptor,
              let drawable = currentDrawable else { return }
        renderer.render(atTime: CACurrentMediaTime(), viewport: CGRect(origin: .zero, size: drawableSize),
                        commandBuffer: buffer, passDescriptor: pass)
        buffer.present(drawable)
        buffer.commit()
        if let onFirstFrame {
            self.onFirstFrame = nil
            Task { @MainActor in onFirstFrame() }
        }
    }
}

@MainActor
final class PliegueModel {
    static let backdrop: UInt32 = 0xf1dfb8
    private static let halfSide: Float = 0.93
    private static let cameraPosition: SIMD3<Float> = [0.19, 2.20, 6.05]
    private static let target: SIMD3<Float> = [0, 1.24, 0]
    let stage = MuseumStage(background: PliegueModel.backdrop, shadowSize: CGSize(width: 2.45, height: 1.1),
                            camera: PliegueModel.cameraPosition, target: PliegueModel.target,
                            fieldOfView: 29)
    private let pivot = SCNNode()
    private let bird = SCNNode()
    private let paper = SCNNode()
    private var wings: [SCNNode] = []
    private var corners: [(node: SCNNode, axis: SIMD3<Float>)] = []

    init() {
        stage.scene.rootNode.addChildNode(pivot)
        pivot.simdPosition.y = 1.21
        pivot.addChildNode(bird)
        pivot.addChildNode(paper)
        makeBird()
        makePaper()
        pose(fold: 0)
    }

    func framePaper(_ entrance: EntrancePose, side: CGFloat) {
        stage.contact.opacity = entrance.takeoff * (1 - entrance.lift)
        // Project the unturned square onto precisely the same bounds as the launch artwork.
        guard let camera = stage.camera.camera else { return }
        let halfAngle = Float(camera.fieldOfView) * .pi / 360
        let distance = Self.halfSide * Float(entrance.canvasHeight / side) / tan(halfAngle)
        let center: SIMD3<Float> = [0, 1.21, 0]
        let front = center + SIMD3<Float>(0, 0, distance)
        let progress = Float(entrance.takeoff)
        stage.camera.simdPosition = front + (Self.cameraPosition - front) * progress
        stage.camera.look(at: SCNVector3(center + (Self.target - center) * progress))
    }

    func pose(fold value: Float, wingBeat: Float = 0) {
        // Flatten the bird into the folded packet while it is edge-on.
        let packet = soften(value, 0.32, 0.47)
        let reveal = soften(value, 0.32, 0.44)
        let tuck = soften(value, 0.10, 0.42)
        let turn = soften(value, 0.22, 0.83)
        pivot.eulerAngles = SCNVector3(0, -.pi * 2 * turn, 0.16 * sin(.pi * turn))
        pivot.simdPosition.y = 1.21 + 0.20 * sin(.pi * turn)
        bird.simdScale = [max(0.001, 1 - packet), max(0.001, 1 - packet), max(0.001, 1 - tuck)]
        bird.isHidden = packet >= 1
        for (index, wing) in wings.enumerated() {
            let side: Float = index == 0 ? 1 : -1
            wing.eulerAngles.z = side * (0.25 + 0.64 * tuck) - 1.95 * wingBeat
            wing.eulerAngles.x = -side * 0.55 * wingBeat
        }
        paper.simdScale = SIMD3<Float>(repeating: max(0.001, reveal))
        paper.isHidden = reveal <= 0
        for (index, corner) in corners.enumerated() {
            let delay = Float(index) * 0.035
            let open = soften(value, 0.55 + delay, 0.88 + delay)
            corner.node.simdOrientation = simd_quatf(angle: (0.045 - .pi) * (1 - open), axis: corner.axis)
        }
    }

    private func makeBird() {
        // Alternating facets are the creases and pleats of a paper model.
        let spine: SIMD3<Float> = [-0.38, 0.34, 0.30]
        let throat: SIMD3<Float> = [0.34, 0.43, 0.25]
        let breast: SIMD3<Float> = [0.35, -0.15, 0.45]
        let belly: SIMD3<Float> = [-0.16, -0.58, 0.17]
        fold(on: bird, 0xf88628, [spine, throat, breast, belly])
        fold(on: bird, 0xc64e21, [spine, belly, [-0.63, -0.36, 0.02]])
        fold(on: bird, 0xf6a849, [breast, belly, [0.06, -0.48, -0.28]])
        fold(on: bird, 0xfde5b6, [throat, breast, [0.58, 0.25, 0.25]])
        fold(on: bird, 0x1d5daa, [spine, throat, [0.20, 0.31, -0.42], [-0.50, -0.26, -0.30]])
        fold(on: bird, 0x173b78, [spine, [-0.50, -0.26, -0.30], [-0.66, -0.36, 0.02]])
        fold(on: bird, 0x217bc2, [[-0.61, -0.28, 0.13], [-0.22, -0.40, 0.21], [-0.90, -0.68, -0.01]])
        fold(on: bird, 0x13418c, [[-0.61, -0.28, 0.13], [-0.90, -0.68, -0.01], [-1.17, -0.46, -0.03]])

        let headTop: SIMD3<Float> = [0.02, 0.92, 0.08]
        let brow: SIMD3<Float> = [0.60, 0.77, 0.21]
        let cheek: SIMD3<Float> = [0.45, 0.52, 0.46]
        let nape: SIMD3<Float> = [-0.43, 0.59, 0.08]
        fold(on: bird, 0x2099d5, [nape, headTop, brow, cheek])
        fold(on: bird, 0x145cb6, [nape, cheek, breast, spine])
        fold(on: bird, 0x40b8de, [nape, headTop, [-0.47, 0.88, 0.02]])
        fold(on: bird, 0x21418c, [headTop, [0.26, 0.65, -0.38], brow])
        fold(on: bird, 0xfce6be, [cheek, [0.64, 0.57, 0.26], throat])
        let beakTip: SIMD3<Float> = [1.32, 0.62, 0.18]
        fold(on: bird, 0x213748, [brow, beakTip, [0.66, 0.57, 0.35]])
        fold(on: bird, 0x547481, [brow, [0.61, 0.62, 0.02], beakTip])
        fold(on: bird, 0xe6a24f, [[0.66, 0.57, 0.35], beakTip, [0.67, 0.53, 0.24]])
        bird.addChildNode(MuseumNode.ellipsoid(tint: 0x172b3b, at: [0.40, 0.682, 0.345],
                                               scale: [0.069, 0.071, 0.041]))
        bird.addChildNode(MuseumNode.ellipsoid(tint: 0xfff0d7, at: [0.423, 0.707, 0.379],
                                               scale: [0.018, 0.018, 0.011]))
        for z: Float in [0.08, 0.37] {
            fold(on: bird, 0xd55c22, [[-0.14, -0.48, z], [0.04, -0.65, z], [0.18, -0.63, z + 0.08]])
        }
        for side: Float in [1, -1] {
            let wing = SCNNode()
            wing.simdPosition = [-0.30, 0.31, 0.11 + 0.25 * side]
            bird.addChildNode(wing)
            fold(on: wing, 0x1767b6, [[0.24, 0.08, 0], [-0.37, 0.02, 0], [-0.53, -0.59, 0.09], [0.11, -0.31, 0.18]])
            fold(on: wing, 0x2d99d8, [[0.24, 0.08, 0], [0.11, -0.31, 0.18], [-0.17, -0.72, 0.06]])
            fold(on: wing, 0x19528e, [[0.11, -0.31, 0.18], [-0.53, -0.59, 0.09], [-0.17, -0.72, 0.06]])
            wing.addChildNode(MuseumNode.ellipsoid(tint: 0xdba858, at: [0.11, -0.06, 0.117], scale: [0.054, 0.054, 0.034]))
            wings.append(wing)
        }
    }

    private func makePaper() {
        let h = Self.halfSide
        fold(on: paper, 0x197cb3, [[0, h, 0], [-h, 0, 0], [0, -h, 0], [h, 0, 0]])
        let points: [SIMD3<Float>] = [[0, h, 0], [-h, 0, 0], [0, -h, 0], [h, 0, 0]]
        let colors: [UInt32] = [0x205d9d, 0x2566a7, 0x1e72b2, 0x2c8bc0]
        for i in points.indices {
            let start = points[i]
            let end = points[(i + 1) % points.count]
            let hinge = SCNNode()
            let mid = (start + end) / 2
            hinge.simdPosition = mid
            paper.addChildNode(hinge)
            fold(on: hinge, colors[i], [start - mid, end - mid, mid])
            corners.append((hinge, simd_normalize(end - start)))
        }
        for sign: Float in [-1, 1] {
            fold(on: paper, 0xffe6aa, [[sign * 0.60, 0.30, 0.012], [sign * 0.40, 0.30, 0.012],
                                       [sign * 0.25, -0.26, 0.012], [sign * 0.40, -0.36, 0.012]])
            fold(on: paper, 0xfffbdf, [[sign * 0.40, -0.36, 0.012], [sign * 0.25, -0.26, 0.012],
                                       [0, 0.15, 0.012], [0, -0.08, 0.012]])
        }
    }

    private func soften(_ value: Float, _ low: Float, _ high: Float) -> Float {
        let fraction = max(0, min((value - low) / (high - low), 1))
        return fraction * fraction * (3 - 2 * fraction)
    }

    private func fold(on parent: SCNNode, _ tint: UInt32, _ vertices: [SIMD3<Float>]) {
        let normal = simd_normalize(simd_cross(vertices[1] - vertices[0], vertices[2] - vertices[0]))
        let points = SCNGeometrySource(vertices: vertices.map { SCNVector3($0) })
        let normals = SCNGeometrySource(normals: vertices.map { _ in SCNVector3(normal) })
        let indices: [Int32] = vertices.count == 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]
        let mesh = SCNGeometry(sources: [points, normals], elements: [
            SCNGeometryElement(indices: indices, primitiveType: .triangles)
        ])
        let node = MuseumNode.make(mesh, tint: tint, at: .zero)
        node.geometry?.firstMaterial?.isDoubleSided = true
        parent.addChildNode(node)
    }
}
