import simd

/// One illustrative hinge for this registered right arm. Angles are added
/// to the source pose. They are not measurements of a visitor's joint.
struct ElbowPose {
    // Fit to the distal humerus cross sections near x = -24 and +6 mm.
    // The small tilt keeps both forearm bones aligned during the turn.
    static let pivot = SIMD3<Float>(-0.005, -0.0271, -0.0031)
    static let axis = simd_normalize(SIMD3<Float>(-1, 0.145, -0.148))
    private static let front = simd_normalize(simd_cross(-axis, SIMD3<Float>(0, 1, 0)))
    private static let up = simd_cross(front, -axis)
    private let meshes: [ArmMesh]

    init(meshes: [ArmMesh]) {
        self.meshes = meshes
    }

    private static func limited(_ degrees: Float) -> Float {
        degrees.isFinite ? min(100, max(0, degrees)) : 0
    }

    static func rotation(_ degrees: Float) -> simd_quatf {
        simd_quatf(angle: limited(degrees) * .pi / 180, axis: axis)
    }

    func posed(at degrees: Float) -> [ArmMesh] {
        let angle = Self.limited(degrees)
        guard angle > 0 else { return meshes }
        let turn = Self.rotation(angle)
        let halfTurn = Self.rotation(angle * 0.5)
        let pivot = Self.pivot
        let up = Self.up
        let front = Self.front
        let fraction = angle / 100

        func moved(_ point: SIMD3<Float>) -> SIMD3<Float> {
            pivot + turn.act(point - pivot)
        }

        func blend(_ x: Float) -> Float {
            let t = min(1, max(0, x))
            return t * t * (3 - 2 * t)
        }

        // Only the long-head source mesh continues down to the radius.
        // Carry the shared belly forward and up while fixing its upper end.
        let insertion = SIMD3<Float>(-0.021, -0.076, 0.012)
        let pull = moved(insertion) - insertion
        func biceps(_ point: SIMD3<Float>) -> SIMD3<Float> {
            let weight = 1 - blend((point.y + 0.077) / 0.275)
            let belly = blend((point.y + 0.030) / 0.130) * blend((0.215 - point.y) / 0.115)
            let lift = up * simd_dot(pull, up)
            let reach = 1 - blend((point.y + 0.070) / 0.054)
            let middle = SIMD3<Float>(0.12 * point.y, point.y, -0.003)
            let bulge = (point - middle) * (0.22 * fraction * belly)
            let lifted = point + weight * lift + reach * (pull - lift) + bulge
            let tendon = 1 - blend((point.y + 0.070) / 0.038)
            return lifted + tendon * (moved(point) - lifted)
        }

        // Wrap the posterior ends around the hinge instead of pulling the
        // tendon straight through the joint. Fade rotation toward the shoulder.
        func triceps(_ point: SIMD3<Float>) -> SIMD3<Float> {
            let weight = 1 - blend((point.y + 0.032) / 0.042)
            return pivot + Self.rotation(angle * weight).act(point - pivot)
        }

        // Work in the half-turned frame. Each rigid end meets a rounded
        // transition. The inside crease needs more room than the outer elbow.
        let sine = simd_dot(halfTurn.act(front), up)
        let cosine = halfTurn.real * halfTurn.real * 2 - 1
        func surface(_ point: SIMD3<Float>) -> SIMD3<Float> {
            let belly = blend((point.y + 0.065) / 0.115) * blend((0.225 - point.y) / 0.105)
            let bulge = blend(point.z / 0.028) * belly * 0.013 * fraction
            let point = point + front * bulge
            let relative = point - pivot
            let y = simd_dot(relative, up)
            let z = simd_dot(relative, front)
            let width = 0.035 + 1.15 * max(0, z)
            if y <= -width { return moved(point) }
            if y >= width { return point }
            let t = y / width
            let along = cosine * y - sine * z * t
            let roundness = blend(-z / 0.020) * (1 - t*t) * (1 - t*t)
            let depth = cosine * z + 0.5 * sine * width * (1 + t*t)
                + roundness * ((1 - cosine)*z - 0.5*sine*width)
            let lateral = relative - y * up - z * front
            return pivot + halfTurn.act(lateral + up * along + front * depth)
        }

        return meshes.map { mesh in
            let positions: [SIMD3<Float>]
            switch mesh.part {
            case .humerus: return mesh
            case .radius, .ulna: positions = mesh.positions.map(moved)
            case .biceps: positions = mesh.positions.map(biceps)
            case .triceps: positions = mesh.positions.map(triceps)
            case .skin: positions = mesh.positions.map(surface)
            }
            return ArmMesh(id: mesh.id, part: mesh.part, positions: positions, indices: mesh.indices)
        }
    }
}
