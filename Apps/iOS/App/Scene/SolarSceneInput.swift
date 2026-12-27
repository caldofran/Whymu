import UIKit

extension SolarViewport: UIGestureRecognizerDelegate {
    func installInput() {
        let touch = NSNumber(value: UITouch.TouchType.direct.rawValue)
        let pointer = NSNumber(value: UITouch.TouchType.indirectPointer.rawValue)
        let orbit = UIPanGestureRecognizer(target: self, action: #selector(drag(_:)))
        orbit.maximumNumberOfTouches = 1
        orbit.allowedTouchTypes = [touch, pointer]
        orbit.delegate = self
        addGestureRecognizer(orbit)

        let pan = UIPanGestureRecognizer(target: self, action: #selector(panMap(_:)))
        pan.minimumNumberOfTouches = 2
        pan.maximumNumberOfTouches = 2
        pan.allowedTouchTypes = [touch]
        pan.delegate = self
        addGestureRecognizer(pan)

        let pinch = UIPinchGestureRecognizer(target: self, action: #selector(pinchZoom(_:)))
        pinch.delegate = self
        addGestureRecognizer(pinch)

        let scroll = UIPanGestureRecognizer(target: self, action: #selector(scrollZoom(_:)))
        scroll.allowedTouchTypes = []
        scroll.allowedScrollTypesMask = .all
        scroll.delegate = self
        addGestureRecognizer(scroll)

        let tap = UITapGestureRecognizer(target: self, action: #selector(tapMap(_:)))
        tap.require(toFail: orbit)
        tap.require(toFail: pan)
        tap.require(toFail: pinch)
        tap.delegate = self
        addGestureRecognizer(tap)
    }

    override var canBecomeFirstResponder: Bool { true }

    override var keyCommands: [UIKeyCommand]? {
        [
            makeKey(UIKeyCommand.inputLeftArrow, action: #selector(keyLeft)),
            makeKey(UIKeyCommand.inputRightArrow, action: #selector(keyRight)),
            makeKey(UIKeyCommand.inputUpArrow, action: #selector(keyUp)),
            makeKey(UIKeyCommand.inputDownArrow, action: #selector(keyDown)),
            makeKey("+", action: #selector(keyZoomIn)),
            makeKey("=", action: #selector(keyZoomIn)),
            makeKey("-", action: #selector(keyZoomOut)),
            makeKey("0", action: #selector(keyReset)),
            makeKey(UIKeyCommand.inputEscape, action: #selector(keyBack)),
        ]
    }

    func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer,
                           shouldRecognizeSimultaneouslyWith otherGestureRecognizer: UIGestureRecognizer) -> Bool {
        gestureRecognizer is UIPinchGestureRecognizer || otherGestureRecognizer is UIPinchGestureRecognizer
    }

    func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldReceive touch: UITouch) -> Bool {
        !(gestureRecognizer is UITapGestureRecognizer && touch.view is UIControl)
    }

    private func makeKey(_ key: String, action: Selector) -> UIKeyCommand {
        let command = UIKeyCommand(input: key, modifierFlags: [], action: action)
        command.wantsPriorityOverSystemBehavior = true
        return command
    }

    @objc private func drag(_ gesture: UIPanGestureRecognizer) {
        guard gesture.state == .changed else { return }
        let change = gesture.translation(in: self)
        gesture.setTranslation(.zero, in: self)
        if gesture.modifierFlags.contains(.shift) || gesture.buttonMask.contains(.secondary) {
            translate(dx: change.x, dy: change.y)
        } else {
            rotate(dx: change.x, dy: change.y)
        }
    }

    @objc private func panMap(_ gesture: UIPanGestureRecognizer) {
        guard gesture.state == .changed else { return }
        let change = gesture.translation(in: self)
        gesture.setTranslation(.zero, in: self)
        translate(dx: change.x, dy: change.y)
    }

    @objc private func pinchZoom(_ gesture: UIPinchGestureRecognizer) {
        guard gesture.state == .changed else { return }
        magnify(Float(gesture.scale), around: gesture.location(in: self))
        gesture.scale = 1
    }

    @objc private func scrollZoom(_ gesture: UIPanGestureRecognizer) {
        guard gesture.state == .changed else { return }
        let change = gesture.translation(in: self)
        gesture.setTranslation(.zero, in: self)
        magnify(exp(Float(min(0.52, max(-0.52, change.y * 0.004)))), around: gesture.location(in: self))
    }

    @objc private func tapMap(_ gesture: UITapGestureRecognizer) {
        becomeFirstResponder()
        pick(at: gesture.location(in: self))
    }

    @objc private func keyLeft() { rotate(dx: -20, dy: 0) }
    @objc private func keyRight() { rotate(dx: 20, dy: 0) }
    @objc private func keyUp() { rotate(dx: 0, dy: -20) }
    @objc private func keyDown() { rotate(dx: 0, dy: 20) }
    @objc private func keyZoomIn() { magnify(1.24) }
    @objc private func keyZoomOut() { magnify(1 / 1.24) }
    @objc private func keyReset() { resetCamera() }
    @objc private func keyBack() { inputs?.onExitFocus?() }
}

@MainActor
final class SolarNameButton: UIControl {
    private let capsule = UIView()
    private let title = UILabel()
    private let dot = UIView()
    private(set) var measuredSize = CGSize(width: 44, height: 23)

    init() {
        super.init(frame: .zero)
        isAccessibilityElement = true
        accessibilityTraits = [.button]
        capsule.backgroundColor = UIColor(red: 0.045, green: 0.058, blue: 0.12, alpha: 0.88)
        capsule.layer.cornerRadius = 11.5
        capsule.layer.borderWidth = 0.75
        capsule.isUserInteractionEnabled = false
        title.textColor = UIColor(white: 0.96, alpha: 1)
        title.font = UIFont.systemFont(ofSize: 12, weight: .semibold).rounded
        dot.layer.cornerRadius = 2.5
        addSubview(capsule)
        capsule.addSubview(dot)
        capsule.addSubview(title)
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { nil }

    func setName(_ name: String, tint: UIColor) {
        accessibilityLabel = name
        title.text = name
        dot.backgroundColor = tint
        capsule.layer.borderColor = tint.withAlphaComponent(0.43).cgColor
        measuredSize = .init(width: max(44, ceil(title.intrinsicContentSize.width) + 23), height: 23)
        setNeedsLayout()
    }

    override func layoutSubviews() {
        super.layoutSubviews()
        capsule.frame = CGRect(x: 0, y: (bounds.height - measuredSize.height) / 2,
                               width: bounds.width, height: measuredSize.height)
        dot.frame = CGRect(x: 8, y: 9, width: 5, height: 5)
        title.frame = CGRect(x: 17, y: 0, width: bounds.width - 22, height: measuredSize.height)
    }

    override var isHighlighted: Bool {
        didSet { capsule.alpha = isHighlighted ? 0.62 : 1 }
    }
}

private extension UIFont {
    var rounded: UIFont {
        fontDescriptor.withDesign(.rounded).map { UIFont(descriptor: $0, size: pointSize) } ?? self
    }
}
