import Foundation
@testable import SpaceStationKit
import Synchronization
import Testing

struct StationFeedTests {
    private static let epoch = Date(timeIntervalSince1970: 1_798_217_503.133)
    private static let hour: Double = 3_600
    private static let tleLine1 = "1 25544U 98067A   26359.70258256  .00006352  00000+0  11918-3 0  9998"
    private static let tleLine2 = "2 25544  51.6324  72.1812 0006646 167.1757 192.9402 15.49996160601442"
    private static let newerTLELine1 = "1 25544U 98067A   26363.70258256  .00006352  00000+0  11918-3 0  9993"

    @Test func concurrentRefreshFallsBackToTLEAndRestoresCache() async throws {
        let now = Self.epoch.addingTimeInterval(18 * Self.hour)
        let harness = Harness(date: now, responses: [Self.empty(status: 503), try Self.tleResponse()])
        let feed = harness.feed()
        #expect(await feed.snapshot().fix(at: now)?.source == "CelesTrak")

        async let first = feed.refresh()
        async let second = feed.refresh()
        let results = await [first, second]
        for result in results {
            let fix = try #require(result.fix(at: now))
            #expect(fix.source == "Where the ISS at?")
            #expect(fix.epoch == Self.epoch)
            #expect(abs(fix.latitude - (-35.81185645031907)) < 0.00003)
            #expect(abs(fix.longitude - 25.192968777881532) < 0.00003)
            #expect(abs(fix.altitude - 425.596375441507) < 0.003)
            #expect(abs(fix.speed - 27_566.09101970368) < 0.005)
        }
        #expect(harness.hosts == ["celestrak.org", "api.wheretheiss.at"])

        let restarted = harness.feed()
        #expect(await restarted.snapshot().fix(at: now)?.source == "Where the ISS at?")
        #expect(await restarted.refresh().fix(at: now)?.source == "Where the ISS at?")
        #expect(harness.hosts.count == 2)
    }

    @Test func freshPrimarySkipsBackupAndUsesFourHourRefreshInterval() async throws {
        let harness = Harness(date: Self.epoch, responses: [try Self.ommResponse(), try Self.ommResponse()])
        let feed = harness.feed()
        #expect(await feed.refresh().fix(at: Self.epoch)?.source == "CelesTrak")
        harness.advance(4 * Self.hour - 1)
        _ = await feed.refresh()
        #expect(harness.hosts == ["celestrak.org"])
        harness.advance(1)
        _ = await feed.refresh()
        #expect(harness.hosts == ["celestrak.org", "celestrak.org"])
    }

    @Test func invalidAndExpiredFeedsKeepDemoAndRetryBackupFirst() async throws {
        let now = Self.epoch.addingTimeInterval(73 * Self.hour)
        let expired = try Self.tleResponse()
        let harness = Harness(date: now, responses: [
            try Self.ommResponse(epoch: "2026-12-32T01:00:00"), expired,
            expired, Self.empty(status: 503), expired,
        ])
        let feed = harness.feed()
        #expect(await feed.refresh().fix(at: now)?.demo == true)
        #expect(harness.hosts == ["celestrak.org", "api.wheretheiss.at"])
        let restarted = harness.feed()
        _ = await restarted.refresh()
        #expect(harness.hosts.count == 2)

        harness.advance(15 * 60)
        _ = await restarted.refresh()
        #expect(harness.hosts == ["celestrak.org", "api.wheretheiss.at", "api.wheretheiss.at"])
        harness.advance(2 * Self.hour)
        _ = await restarted.refresh()
        #expect(harness.hosts.suffix(2) == ["celestrak.org", "api.wheretheiss.at"])
        #expect(harness.hosts.count == 5)
    }

    @Test func reconnectUpdatesPausedFixAndPreservesPrimaryBackoff() async throws {
        let now = Self.epoch.addingTimeInterval(4 * 24 * Self.hour)
        let newer = try Self.tleResponse(line1: Self.newerTLELine1)
        let harness = Harness(date: now, responses: [
            Self.empty(status: 403), Self.empty(status: 503), newer,
            newer, Self.empty(status: 503), newer,
        ])
        let feed = harness.feed()
        #expect(await feed.refresh().fix(at: now)?.demo == true)
        #expect(await feed.refresh(reconnected: true).fix(at: now)?.demo == false)
        #expect(harness.hosts == ["celestrak.org", "api.wheretheiss.at", "api.wheretheiss.at"])

        let restarted = harness.feed()
        harness.advance(4 * Self.hour)
        _ = await restarted.refresh()
        #expect(harness.hosts.last == "api.wheretheiss.at")
        #expect(harness.hosts.count == 4)
        harness.advance(20 * Self.hour)
        _ = await restarted.refresh()
        #expect(harness.hosts.suffix(2) == ["celestrak.org", "api.wheretheiss.at"])
    }

    @Test func rejectsIncorrectCatalogFrameAndTLEChecksum() throws {
        let wrongID = try Self.ommResponse(id: 1)
        let wrongFrame = try Self.ommResponse(frame: "J2000")
        let wrongChecksum = try Self.tleResponse(line1: String(Self.tleLine1.dropLast()) + "1")
        for response in [wrongID, wrongFrame] {
            #expect(OrbitalElements.decode(response.data, from: .celesTrak).flatMap(StationEstimate.init) == nil)
        }
        #expect(OrbitalElements.decode(wrongChecksum.data, from: .whereTheISSAt).flatMap(StationEstimate.init) == nil)
    }

    @Test func snapshotChoosesBundledWhenItIsCloserToTheRequestedDate() throws {
        let nextDayTLE = "1 25544U 98067A   26360.70258256  .00006352  00000+0  11918-3 0  9990"
        let response = try Self.tleResponse(line1: nextDayTLE)
        let elements = try #require(OrbitalElements.decode(response.data, from: .whereTheISSAt))
        let downloaded = try #require(StationEstimate(elements))
        let snapshot = StationOrbit(downloaded: downloaded)
        #expect(downloaded.applies(at: Self.epoch))
        #expect(snapshot.fix(at: Self.epoch)?.source == "CelesTrak")
        #expect(snapshot.fix(at: downloaded.epoch)?.source == "Where the ISS at?")
    }

    private static func empty(status: Int) -> StationFeed.Response {
        StationFeed.Response(status: status, data: Data())
    }

    private static func tleResponse(line1: String = tleLine1) throws -> StationFeed.Response {
        let data = try JSONSerialization.data(withJSONObject: ["line1": line1, "line2": tleLine2])
        return StationFeed.Response(status: 200, data: data)
    }

    private static func ommResponse(
        id: Int = 25_544, epoch: String = "2026-12-25T16:51:43.133184", frame: String = "TEME"
    ) throws -> StationFeed.Response {
        let data = try JSONSerialization.data(withJSONObject: [[
            "NORAD_CAT_ID": id, "EPOCH": epoch, "MEAN_MOTION": 15.4999616,
            "ECCENTRICITY": 0.00066468, "INCLINATION": 51.6324, "RA_OF_ASC_NODE": 72.1812,
            "ARG_OF_PERICENTER": 167.1757, "MEAN_ANOMALY": 192.9402, "BSTAR": 0.00011918023,
            "MEAN_MOTION_DOT": 6.352e-5, "MEAN_MOTION_DDOT": 0, "REF_FRAME": frame,
        ]])
        return StationFeed.Response(status: 200, data: data)
    }

    private final class Harness: Sendable {
        private struct State {
            var date: Date
            var responses: [StationFeed.Response]
            var hosts: [String] = []
            var cache: Data?
        }

        private let state: Mutex<State>

        init(date: Date, responses: [StationFeed.Response]) {
            state = Mutex(State(date: date, responses: responses))
        }

        var hosts: [String] { state.withLock { $0.hosts } }

        func advance(_ seconds: TimeInterval) {
            state.withLock { $0.date = $0.date.addingTimeInterval(seconds) }
        }

        func feed() -> StationFeed {
            StationFeed(
                now: { self.state.withLock { $0.date } },
                request: { url in
                    let result = self.state.withLock { state in
                        state.hosts.append(url.host() ?? "")
                        return state.responses.isEmpty ? Self.emptyResponse : state.responses.removeFirst()
                    }
                    try await Task.sleep(for: .milliseconds(5))
                    return result
                },
                storage: StationFeed.Storage(
                    read: { self.state.withLock { $0.cache } },
                    write: { data in self.state.withLock { $0.cache = data } }
                )
            )
        }

        private static let emptyResponse = StationFeed.Response(status: 503, data: Data())
    }
}
