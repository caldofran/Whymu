import Foundation

public actor StationFeed {
    public static let shared: StationFeed = {
        #if DEBUG
            if hasOfflineTestFixture {
                return StationFeed(
                    now: { Date() },
                    request: { _ in throw URLError(.notConnectedToInternet) },
                    storage: Storage(read: { nil }, write: { _ in })
                )
            }
        #endif
        return StationFeed()
    }()

    /// Lets the UI test harness exercise a refresh with no network or cached elements.
    public static var hasOfflineTestFixture: Bool {
        #if DEBUG
            let process = ProcessInfo.processInfo
            return process.arguments.contains("-WhymuUITest")
                && process.environment["WHYMU_UI_TEST_OFFLINE"] == "1"
        #else
            return false
        #endif
    }

    private static let refreshAge: TimeInterval = 36 * 3_600
    private static let updateInterval: TimeInterval = 4 * 3_600
    private static let primaryInterval: TimeInterval = 2 * 3_600
    private static let primaryBackoff: TimeInterval = 24 * 3_600
    private static let fallbackInterval: TimeInterval = 15 * 60
    private static let cacheKey = "orbita.station.feed.v1"

    private static let session: URLSession = {
        let configuration = URLSessionConfiguration.ephemeral
        configuration.requestCachePolicy = .reloadIgnoringLocalCacheData
        configuration.httpShouldSetCookies = false
        configuration.httpCookieAcceptPolicy = .never
        configuration.timeoutIntervalForRequest = 5
        configuration.timeoutIntervalForResource = 5
        return URLSession(configuration: configuration)
    }()

    struct Response: Sendable {
        let status: Int
        let data: Data
    }

    struct Storage: Sendable {
        let read: @Sendable () -> Data?
        let write: @Sendable (Data) -> Void
    }

    private struct Cache: Codable {
        var elements: OrbitalElements?
        var primaryCheckedAt: Date?
        var blockedByPrimary = false
        var lastRefreshAt: Date?
        var receivedFreshElements = false
    }

    private let now: @Sendable () -> Date
    private let request: @Sendable (URL) async throws -> Response
    private let storage: Storage
    private var cache: Cache
    private var downloaded: StationEstimate?
    private var pendingRefresh: Task<StationOrbit, Never>?

    public init() {
        self.init(
            now: { Date() }, request: Self.load,
            storage: Storage(
                read: { UserDefaults.standard.data(forKey: Self.cacheKey) },
                write: { UserDefaults.standard.set($0, forKey: Self.cacheKey) }
            )
        )
    }

    init(
        now: @escaping @Sendable () -> Date,
        request: @escaping @Sendable (URL) async throws -> Response,
        storage: Storage
    ) {
        self.now = now
        self.request = request
        self.storage = storage

        var cache = storage.read().flatMap { try? JSONDecoder().decode(Cache.self, from: $0) } ?? Cache()
        let downloaded = cache.elements.flatMap(StationEstimate.init)
        cache.elements = downloaded?.elements
        if downloaded?.applies(at: now()) != true {
            cache.receivedFreshElements = false
        }
        self.cache = cache
        self.downloaded = downloaded
    }

    /// Returns cached and bundled orbital data immediately.
    public func snapshot() -> StationOrbit {
        StationOrbit(downloaded: downloaded)
    }

    /// Refreshes the feed if it is due, deduplicating calls while a request is in flight.
    public func refresh() async -> StationOrbit {
        await refresh(reconnected: false)
    }

    /// Retries the backup after connectivity returns. The primary provider keeps its normal interval.
    public func refresh(reconnected: Bool) async -> StationOrbit {
        if let pendingRefresh { return await pendingRefresh.value }
        let currentDate = now()
        let nextInterval = cache.receivedFreshElements ? Self.updateInterval : Self.fallbackInterval
        let retryBackup = reconnected && !cache.receivedFreshElements
        if !retryBackup, let lastRefreshAt = cache.lastRefreshAt,
           (0..<nextInterval).contains(currentDate.timeIntervalSince(lastRefreshAt)) {
            return snapshot()
        }

        let task = Task { await update(at: currentDate) }
        pendingRefresh = task
        return await task.value
    }

    private func update(at date: Date) async -> StationOrbit {
        defer { pendingRefresh = nil }
        let primaryInterval = cache.blockedByPrimary ? Self.primaryBackoff : Self.primaryInterval
        let elapsed = cache.primaryCheckedAt.map { date.timeIntervalSince($0) }
        var primary: StationEstimate?
        if elapsed.map({ !(0..<primaryInterval).contains($0) }) ?? true {
            cache.primaryCheckedAt = date
            cache.blockedByPrimary = false
            saveCache()
            primary = await fetch(.celesTrak)
        }

        let primaryIsFresh = primary.map { $0.applies(at: date) && date.timeIntervalSince($0.epoch) <= Self.refreshAge }
        let fallback = primaryIsFresh == true ? nil : await fetch(.whereTheISSAt)

        var receivedFreshElements = false
        for case let estimate? in [primary, fallback] where estimate.applies(at: date) {
            if let existing = downloaded, existing.applies(at: date) {
                if estimate.epoch > existing.epoch ||
                    (estimate.epoch == existing.epoch && estimate.elements.provider == .celesTrak) {
                    downloaded = estimate
                }
            } else {
                downloaded = estimate
            }
            if date.timeIntervalSince(estimate.epoch) <= Self.refreshAge {
                receivedFreshElements = true
            }
        }
        cache.elements = downloaded?.elements
        cache.lastRefreshAt = now()
        cache.receivedFreshElements = receivedFreshElements
        saveCache()
        return snapshot()
    }

    private func fetch(_ provider: OrbitalElements.Provider) async -> StationEstimate? {
        guard let response = try? await request(provider.url) else { return nil }
        if provider == .celesTrak && (response.status == 403 || response.status == 404) {
            cache.blockedByPrimary = true
        }
        guard (200..<300).contains(response.status), response.data.count <= 65_536,
              let elements = OrbitalElements.decode(response.data, from: provider) else { return nil }
        return StationEstimate(elements)
    }

    private func saveCache() {
        if let data = try? JSONEncoder().encode(cache) {
            storage.write(data)
        }
    }

    private static func load(_ url: URL) async throws -> Response {
        let (data, response) = try await session.data(from: url)
        return Response(status: (response as? HTTPURLResponse)?.statusCode ?? 0, data: data)
    }
}
