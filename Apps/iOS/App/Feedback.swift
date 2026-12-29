import AVFoundation
import CoreHaptics
import SwiftUI

@MainActor
enum AppFeedback {
    private static var engine: CHHapticEngine?
    private static var defaults = UserDefaults.standard
    // The simulator has no haptic hardware. Even probing it starts audio services.
    #if targetEnvironment(simulator)
        private static let supportsHaptics = false
    #else
        private static let supportsHaptics = CHHapticEngine.capabilitiesForHardware().supportsHaptics
    #endif

    static func configure(defaults: UserDefaults) {
        self.defaults = defaults
    }

    private static func pulse(_ success: Bool) {
        guard defaults.object(forKey: "haptics") as? Bool ?? true else { return }
        guard supportsHaptics else { return }
        do {
            if engine == nil {
                let newEngine = try CHHapticEngine()
                newEngine.isAutoShutdownEnabled = true
                engine = newEngine
            }
            guard let engine else { return }
            try engine.start()
            let events = (success ? [0.0, 0.13] : [0.0]).map { time in
                CHHapticEvent(
                    eventType: .hapticTransient,
                    parameters: [
                        .init(parameterID: .hapticIntensity, value: success ? 0.7 : 0.35),
                        .init(parameterID: .hapticSharpness, value: 0.5),
                    ], relativeTime: time)
            }
            let pattern = try CHHapticPattern(events: events, parameters: [])
            try engine.makePlayer(with: pattern).start(atTime: CHHapticTimeImmediate)
        } catch { engine = nil }
    }

    private static let sound = RewardSound()
    static func success() {
        pulse(true)
        guard defaults.object(forKey: "effects") as? Bool ?? true else { return }
        Task { await sound.play() }
    }

    static func tap() { pulse(false) }
}

// Audio session activation can block on the first correct answer.
private actor RewardSound {
    private var player: AVAudioPlayer?

    func play() {
        if player == nil, let url = Bundle.main.url(forResource: "spark", withExtension: "wav") {
            player = try? AVAudioPlayer(contentsOf: url)
            player?.volume = 0.3
        }
        player?.currentTime = 0
        player?.play()
    }
}

@MainActor
final class Narrator {
    // SwiftUI can construct a new reader on every redraw, even when narration is idle.
    private var synthesizer: AVSpeechSynthesizer?

    func read(_ text: String, english: Bool) {
        let synthesizer = self.synthesizer ?? AVSpeechSynthesizer()
        self.synthesizer = synthesizer
        if synthesizer.isSpeaking {
            stop()
            return
        }
        let phrase = AVSpeechUtterance(string: text)
        phrase.voice = AVSpeechSynthesisVoice(language: english ? "en-US" : "es-ES")
        phrase.rate = 0.43
        synthesizer.speak(phrase)
    }

    func stop() { synthesizer?.stopSpeaking(at: .immediate) }
}
