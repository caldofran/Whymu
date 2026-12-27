import Foundation
import Observation

@MainActor @Observable
final class SimulationClock {
    static let limits = Date(timeIntervalSince1970: -2_208_988_800)...Date(timeIntervalSince1970: 4_133_980_799)
    static let rates: [Double] = [1, 60, 3600, 86400, 604800, 2_592_000, 31_557_600]
    private var anchor = Date()
    private var started = Date()
    private(set) var live = true
    private(set) var playing = true
    private(set) var rate: Double = 1

    func instant(at now: Date = .now) -> Date {
        if live { return now }
        let offset = playing ? now.timeIntervalSince(started) * rate : 0
        return clamped(anchor.addingTimeInterval(offset))
    }

    private func clamped(_ date: Date) -> Date {
        min(max(date, Self.limits.lowerBound), Self.limits.upperBound)
    }

    func jump(_ date: Date) {
        live = false
        playing = false
        anchor = clamped(date)
        rate = 1
    }

    func reset() {
        live = true
        rate = 1
        playing = true
    }

    func setRate(_ speed: Double, at now: Date = .now) {
        anchor = instant(at: now)
        started = now
        live = false
        playing = speed != 0
        if playing { rate = speed }
    }

    func toggle() { setRate(playing ? 0 : rate) }

    func reachedLimit(_ date: Date) -> Bool {
        guard playing, !live else { return false }
        return rate > 0 ? date >= Self.limits.upperBound : date <= Self.limits.lowerBound
    }

    func stopAtLimit(_ date: Date) {
        guard reachedLimit(date) else { return }
        jump(date)
    }

    func step(_ direction: Int, fine: Bool) {
        let start = fine ? 1 : 3
        let current = Self.rates.firstIndex(of: abs(rate)) ?? 0
        let accelerating = (rate > 0) == (direction > 0) && playing
        let i = min(Self.rates.count - 1, max(start, current + (accelerating ? 1 : 0)))
        setRate(Double(direction) * Self.rates[i])
    }
}
