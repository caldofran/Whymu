import Foundation

struct AnatomyContent: Decodable, Sendable {
    enum Prediction: String, CaseIterable, Decodable, Sendable {
        case together, still
    }

    struct Words: Decodable, Sendable {
        struct Depth: Decodable, Sendable {
            let title, prompt: String
        }

        struct Challenge: Decodable, Sendable {
            let title, prediction, observation, question, clue, retry, explanation: String
            let options: [String: String]
        }

        struct ModelObservation: Decodable, Sendable {
            let start, bent, surface, hidden: String
        }

        let depths: [String: Depth]
        let parts: [String: String]
        let modelObservation: ModelObservation
        let challenge: Challenge
    }

    let sources: [String: URL]
    let answer: Prediction
    let es, en: Words

    func words(_ english: Bool) -> Words { english ? en : es }

    func describe(_ arm: ArmState, english: Bool) -> String {
        let descriptions = words(english).modelObservation
        if arm.layers.contains(.skin) { return descriptions.surface }
        if !arm.isVisible(.radius) { return descriptions.hidden }
        let angle = Int(arm.flexion.rounded())
        if angle == 0 { return descriptions.start }
        return descriptions.bent.replacingOccurrences(of: "{angle}", with: String(angle))
    }
}

struct AnatomyChallenge: Equatable {
    static let activityID = "anatomy.elbow"
    typealias Prediction = AnatomyContent.Prediction

    enum Step: Equatable {
        case ready
        case predict
        case observe(Prediction)
        case retry(Prediction)
        case explain
    }

    private(set) var step: Step = .ready
    private(set) var isPaused = false
    private(set) var comparedPoses = false
    var showsClue = false
    private var reference: Observation?

    private struct Observation: Equatable {
        let angle: Float
        let viewpoint: SIMD3<Float>
    }

    var isActive: Bool {
        step != .ready && step != .explain
    }

    mutating func start() {
        self = AnatomyChallenge()
        step = .predict
    }

    mutating func predict(_ prediction: Prediction, arm: ArmState) {
        guard step == .predict, !isPaused else { return }
        step = .observe(prediction)
        observe(arm)
    }

    mutating func observe(_ arm: ArmState) {
        guard case .observe = step, !isPaused, !comparedPoses else { return }
        guard arm.layers == [.bones] else {
            reference = nil
            return
        }
        let observation = Observation(angle: arm.flexion, viewpoint: [arm.yaw, arm.pitch, arm.zoom])
        guard let reference, reference.viewpoint == observation.viewpoint else {
            reference = observation
            return
        }
        if abs(observation.angle - reference.angle) >= 20 { comparedPoses = true }
    }

    mutating func clearReference() {
        reference = nil
    }

    mutating func check(_ observation: Prediction, answer: Prediction) -> Bool {
        guard case let .observe(prediction) = step, !isPaused, comparedPoses else { return false }
        step = observation == answer ? .explain : .retry(prediction)
        return observation == answer
    }

    mutating func retry() {
        guard case let .retry(prediction) = step, !isPaused else { return }
        step = .observe(prediction)
    }

    mutating func togglePause() {
        guard isActive else { return }
        isPaused.toggle()
    }
}
