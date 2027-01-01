import ImageIO
import SwiftUI

/// A pan beginning on the model belongs to the globe. The sky windows
/// and the space outside the model remain available for scrolling.
struct OrbitDrag: UIViewRepresentable {
    let track: (CGPoint, CGPoint, Bool) -> Void

    func makeUIView(context: Context) -> PanView { PanView() }
    func updateUIView(_ uiView: PanView, context: Context) { uiView.track = track }

    final class PanView: UIView, UIGestureRecognizerDelegate {
        var track: ((CGPoint, CGPoint, Bool) -> Void)?

        override init(frame: CGRect) {
            super.init(frame: frame)
            let pan = UIPanGestureRecognizer(target: self, action: #selector(drag))
            pan.maximumNumberOfTouches = 1
            pan.delegate = self
            addGestureRecognizer(pan)
        }

        required init?(coder: NSCoder) { nil }

        override func point(inside point: CGPoint, with event: UIEvent?) -> Bool {
            // Reserve the outer edges for scrolling past tall scenes.
            bounds.insetBy(dx: bounds.width * 0.075, dy: 0).contains(point)
        }

        func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer,
                               shouldBeRequiredToFailBy otherGestureRecognizer: UIGestureRecognizer) -> Bool {
            otherGestureRecognizer.view is UIScrollView
        }

        @objc private func drag(_ pan: UIPanGestureRecognizer) {
            let point = pan.location(in: self)
            let delta = pan.translation(in: self)
            let start = CGPoint(x: point.x - delta.x, y: point.y - delta.y)
            track?(start, point, pan.state != .began && pan.state != .changed)
        }
    }
}

// Reproject the existing Solar System Scope day map (credits in README)
// onto a globe seen from the north. Rotate this texture under a fixed light.
enum PolarMap {
    static let image = Task.detached(priority: .userInitiated) { () -> CGImage? in
        let size = 512
        guard let url = SolarArt.mapURL("earth_daymap"),
              let source = CGImageSourceCreateWithURL(url as CFURL, nil),
              let image = CGImageSourceCreateImageAtIndex(source, 0, nil)
        else { return nil }
        var pixels = [UInt8](repeating: 0, count: size * size * 8)
        let loaded = pixels.withUnsafeMutableBytes { data in
            guard let context = CGContext(data: data.baseAddress, width: size * 2, height: size,
                                          bitsPerComponent: 8, bytesPerRow: size * 8,
                                          space: CGColorSpaceCreateDeviceRGB(),
                                          bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)
            else { return false }
            context.draw(image, in: CGRect(x: 0, y: 0, width: size * 2, height: size))
            return true
        }
        guard loaded else { return nil }
        return SolarArt.image(width: size, height: size) { x, y in
            let u = (Float(x) + 0.5) * 2 / Float(size) - 1
            let v = (Float(y) + 0.5) * 2 / Float(size) - 1
            let radial = hypot(u, v)
            guard radial <= 1 else { return (0, 0, 0, 0) }
            let col = Int((1 - atan2(v, u) / .pi) * Float(size)) % (size * 2)
            let row = Int(asin(radial) / .pi * Float(size))
            let index = 4 * (row * size * 2 + col)
            return (Float(pixels[index]) / 255, Float(pixels[index + 1]) / 255,
                    Float(pixels[index + 2]) / 255, 1)
        }
    }
}
