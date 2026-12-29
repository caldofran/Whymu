import Foundation

// These case-sensitive names are the parent entities in Atlas.usdz.
enum AtlasLayer: String, CaseIterable, Identifiable, Decodable {
    case bones = "Bones", muscles = "Muscles", organs = "Organs", vessels = "Vessels"

    var id: String { rawValue }

    func title(_ english: Bool) -> String {
        switch self {
        case .bones: english ? "Skeleton" : "Esqueleto"
        case .muscles: english ? "Muscles" : "Músculos"
        case .organs: english ? "Organs" : "Órganos"
        case .vessels: english ? "Blood vessels" : "Vasos sanguíneos"
        }
    }
}

struct AtlasPart: Decodable, Identifiable, Hashable {
    let id: String
    let layer: AtlasLayer
    let es: String
    let en: String

    func title(_ english: Bool) -> String { english ? en : es }

    // The full manifest also records the source IDs and geometry counts.
    static let all: [AtlasPart] = {
        guard let url = Bundle.main.url(forResource: "Atlas", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let parts = try? JSONDecoder().decode([AtlasPart].self, from: data),
              Set(parts.map(\.id)).count == parts.count else { return [] }
        return parts
    }()

    static let byID = Dictionary(uniqueKeysWithValues: all.map { ($0.id, $0) })
}

struct AtlasState: Equatable {
    static let zoomRange: ClosedRange<Float> = 0.65...5

    private struct Camera: Equatable {
        var focusID: String?
        var yaw: Float = 0
        var pitch: Float = 0
        var zoom: Float = 1
        var pan: SIMD2<Float> = .zero
    }

    private struct Exploration: Equatable {
        var layers: Set<AtlasLayer> = [.bones, .organs]
        var selectedID: String?
        var camera = Camera()
        var beforeIsolation: Camera?
    }

    private var view = Exploration()
    private var beforeHeart: Exploration?
    private(set) var heartStep = 0

    var layers: Set<AtlasLayer> { view.layers }
    var selectedID: String? { view.selectedID }
    var selected: AtlasPart? { selectedID.flatMap { AtlasPart.byID[$0] } }
    var parts: [AtlasPart] { AtlasPart.all.filter { layers.contains($0.layer) } }
    var isolated: Bool { view.beforeIsolation != nil }
    var focusID: String? { view.camera.focusID }
    var yaw: Float {
        get { view.camera.yaw }
        set { view.camera.yaw = newValue.isFinite ? newValue.truncatingRemainder(dividingBy: 2 * .pi) : 0 }
    }
    var pitch: Float {
        get { view.camera.pitch }
        set { view.camera.pitch = newValue.isFinite ? min(1.35, max(-1.35, newValue)) : 0 }
    }
    var zoom: Float {
        get { view.camera.zoom }
        set {
            let old = view.camera.zoom
            view.camera.zoom = newValue.isFinite ? min(Self.zoomRange.upperBound, max(Self.zoomRange.lowerBound, newValue)) : 1
            pan = view.camera.pan * (view.camera.zoom / old)
        }
    }

    // View heights from the centre of the fitted pose. Zooming out to the
    // overview recentres it, even when the last gesture was off centre.
    var pan: SIMD2<Float> {
        get { view.camera.pan }
        set {
            let limit = max(0, zoom - 1) * 0.5
            guard newValue.x.isFinite, newValue.y.isFinite else { return }
            view.camera.pan = SIMD2(min(limit, max(-limit, newValue.x)), min(limit, max(-limit, newValue.y)))
        }
    }

    mutating func magnify(by scale: Float, around point: SIMD2<Float>) {
        let oldZoom = zoom
        let oldPan = pan
        zoom *= scale
        pan = point + (oldPan - point) * (zoom / oldZoom)
    }

    func isVisible(_ id: String) -> Bool {
        guard let part = AtlasPart.byID[id], layers.contains(part.layer) else { return false }
        return !isolated || selectedID == id
    }

    mutating func toggle(_ layer: AtlasLayer) {
        endComparison()
        leaveIsolation()
        if !view.layers.insert(layer).inserted { view.layers.remove(layer) }
        if let selectedID, !isVisible(selectedID) { view.selectedID = nil }
        if let focusID, !isVisible(focusID) { view.camera = Camera() }
    }

    mutating func select(_ id: String?) {
        if let id, !isVisible(id) { return }
        if isolated { leaveIsolation() }
        view.selectedID = id == selectedID ? nil : id
    }

    mutating func focus(_ id: String) {
        guard let part = AtlasPart.byID[id], layers.contains(part.layer) else { return }
        endComparison()
        view.selectedID = id
        view.camera = Camera(focusID: id)
    }

    mutating func toggleIsolation() {
        guard let selectedID else { return }
        if isolated {
            leaveIsolation()
        } else {
            view.beforeIsolation = view.camera
            view.camera = Camera(focusID: selectedID)
        }
    }

    private mutating func leaveIsolation() {
        if let previous = view.beforeIsolation { view.camera = previous }
        view.beforeIsolation = nil
    }

    mutating func fullBody() {
        endComparison()
        view.beforeIsolation = nil
        view.camera = Camera()
    }

    mutating func reset() { self = AtlasState() }

    // Keep the same viewpoint between comparisons. Leaving the guided
    // activity explicitly restores the child's earlier free exploration.
    mutating func advanceHeart() {
        if heartStep == 0 {
            beforeHeart = view
            view = Exploration(camera: Camera(focusID: "heart", zoom: Self.zoomRange.lowerBound))
        } else {
            leaveIsolation()
        }
        heartStep = heartStep == 1 ? 2 : 1
        view.layers = heartStep == 1 ? [.bones, .organs] : [.organs]
        view.selectedID = heartStep == 2 ? "heart" : nil
    }

    mutating func stopHeart() {
        if let beforeHeart { view = beforeHeart }
        endComparison()
    }

    private mutating func endComparison() {
        beforeHeart = nil
        heartStep = 0
    }
}
