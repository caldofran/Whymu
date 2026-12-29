import SpaceStationKit
import SwiftUI
import Network

struct StationView: View {
    let date: Date
    let english: Bool
    let model: Bool
    let cameraInsets: EdgeInsets
    var paths = true
    @Binding var showMap: Bool
    let onMapPresented: () -> Void
    let onMapDismissed: () -> Void
    var onShowModel: (() -> Void)? = nil

    @State private var orbit = StationOrbit.bundled
    @State private var route: StationRoute?
    @State private var routeUpdatedAt: TimeInterval = 0

    private static let refreshesStationFeed =
        !ProcessInfo.processInfo.arguments.contains("-WhymuUITest") || StationFeed.hasOfflineTestFixture

    var body: some View {
        GeometryReader { geometry in
            let viewport = CGRect(x: cameraInsets.leading, y: cameraInsets.top,
                                  width: max(1, geometry.size.width - cameraInsets.leading - cameraInsets.trailing),
                                  height: max(1, geometry.size.height - cameraInsets.top - cameraInsets.bottom))
            let fix = orbit.fix(at: date)
            let showTelemetry = !model || fix == nil
            let largeMap = viewport.width >= 480 && viewport.height >= 315
            let mapWidth = min(229, max(172, viewport.width * 0.32))
            let trackingInsets = EdgeInsets(top: cameraInsets.top,
                                            leading: cameraInsets.leading + (largeMap && showTelemetry && fix != nil ? mapWidth * 0.43 : 0),
                                            bottom: cameraInsets.bottom + (showTelemetry && !largeMap && viewport.height > 100 ? 48 : 0),
                                            trailing: cameraInsets.trailing)
            let telemetry = StationTelemetry(fix: fix, route: route, date: date, english: english)
            ZStack(alignment: .topLeading) {
                StationSceneCanvas(fix: fix, date: date, model: model, route: route, paths: paths,
                                   cameraInsets: trackingInsets, onShowModel: onShowModel)
                if showTelemetry && viewport.height >= 74 {
                    VStack(alignment: .leading) {
                        Spacer(minLength: 0)
                        if largeMap, fix != nil {
                            Button { showMap = true } label: {
                                telemetry.fullCard
                            }
                            .buttonStyle(.plain)
                            .accessibilityLabel(english ? "Ground track map" : "Mapa de la trayectoria")
                            .accessibilityValue(telemetry.statusTitle)
                            .accessibilityHint(english ? "Opens a larger ground track map" : "Abre un mapa más grande de la trayectoria")
                            .accessibilityIdentifier("iss.groundTrack")
                            .frame(width: mapWidth)
                        } else {
                            HStack(spacing: 8) {
                                telemetry.compactCard
                                if fix != nil {
                                    RoundKey(symbol: "map", label: english ? "Ground track map" : "Mapa de la trayectoria") {
                                        showMap = true
                                    }
                                    .orbitPanel(radius: 17)
                                    .accessibilityIdentifier("iss.groundTrack")
                                }
                            }
                        }
                    }
                    .padding(.horizontal, 12)
                    .padding(.bottom, 8)
                    .frame(width: viewport.width, height: viewport.height, alignment: .bottomLeading)
                    .offset(x: viewport.minX, y: viewport.minY)
                }
            }
            .sheet(isPresented: $showMap, onDismiss: onMapDismissed) {
                NavigationStack {
                    ScrollView {
                        telemetry.fullCard
                            .frame(maxWidth: 520)
                            .padding(16)
                            .frame(maxWidth: .infinity)
                    }
                    .accessibilityIdentifier("iss.groundTrack.sheet")
                    .navigationTitle(english ? "Ground track" : "Trayectoria sobre la Tierra")
                    .navigationBarTitleDisplayMode(.inline)
                    .toolbar { CloseSheet(english: english) }
                }
                .orbitSheet()
                .onAppear(perform: onMapPresented)
            }
        }
        .onChange(of: date, initial: true) { _, time in updateRoute(date: time) }
        .onChange(of: orbit.fix(at: date)?.epoch) { _, _ in updateRoute(date: date, force: true) }
        .task {
            guard Self.refreshesStationFeed else { return }
            orbit = await StationFeed.shared.snapshot()
            while !Task.isCancelled {
                orbit = await StationFeed.shared.refresh()
                // StationFeed owns throttling, including the shorter retry interval after a failure.
                do { try await Task.sleep(for: .seconds(60)) }
                catch { break }
            }
        }
        .task {
            guard Self.refreshesStationFeed, !StationFeed.hasOfflineTestFixture else { return }
            let monitor = NWPathMonitor()
            defer { monitor.cancel() }
            var wasOffline = false
            for await path in monitor {
                if Task.isCancelled { break }
                if wasOffline && path.status == .satisfied {
                    orbit = await StationFeed.shared.refresh(reconnected: true)
                }
                wasOffline = path.status != .satisfied
            }
        }
    }

    private func updateRoute(date: Date, force: Bool = false) {
        guard let fix = orbit.fix(at: date) else {
            if route != nil { route = nil }
            return
        }
        let now = ProcessInfo.processInfo.systemUptime
        if !force, let route, route.epoch == fix.epoch {
            guard abs(date.timeIntervalSince(route.reference)) > 15, now - routeUpdatedAt > 0.22 else { return }
        }
        let samples = (-47...47).compactMap { minute -> StationSample? in
            let when = date.addingTimeInterval(Double(minute) * 60)
            guard let sample = minute == 0 ? fix : orbit.fix(at: when), sample.epoch == fix.epoch else { return nil }
            return StationSample(date: when, fix: sample)
        }
        routeUpdatedAt = now
        route = StationRoute(reference: date, epoch: fix.epoch, samples: samples)
    }
}

struct StationRoute {
    let reference: Date
    let epoch: Date?
    let samples: [StationSample]
}

struct StationSample {
    let date: Date
    let fix: StationFix
}

@MainActor
private struct StationTelemetry {
    let fix: StationFix?
    let route: StationRoute?
    let date: Date
    let english: Bool

    private var locale: Locale { Locale(identifier: english ? "en_GB" : "es_ES") }

    var compactCard: some View {
        VStack(alignment: .leading, spacing: 3) {
            status
            if let fix {
                Text("\(integer(fix.altitude)) km  ·  \(integer(fix.speed)) km/h")
                    .font(.caption.monospacedDigit().weight(.medium))
                    .foregroundStyle(.white.opacity(0.82))
            }
        }
        .lineLimit(1)
        .minimumScaleFactor(0.72)
        .padding(.horizontal, 10)
        .padding(.vertical, 7)
        .orbitPanel(radius: 15)
        .accessibilityElement(children: .combine)
    }

    var fullCard: some View {
        VStack(alignment: .leading, spacing: 8) {
            status
            if let fix {
                StationGroundMap(fix: fix, route: route, english: english)
                Text(coordinates(fix))
                    .font(.caption.monospacedDigit().weight(.semibold))
                HStack(spacing: 14) {
                    metric(english ? "Altitude" : "Altitud", "\(integer(fix.altitude)) km")
                    metric(english ? "Speed" : "Velocidad", "\(integer(fix.speed)) km/h")
                }
                if !fix.demo, let city = StationPlaces.closest(latitude: fix.latitude, longitude: fix.longitude) {
                    let name = english ? city.english : city.spanish
                    let distance = integer(city.distance)
                    Text(english ? "The yellow dot is about \(distance) km from \(name)."
                         : "El punto amarillo está a unos \(distance) km de \(name).")
                        .font(.caption2.weight(.medium))
                }
            }
            Text(source)
                .font(.caption2)
                .foregroundStyle(.white.opacity(0.70))
        }
        .padding(10)
        .frame(maxWidth: .infinity, alignment: .leading)
        .orbitPanel(radius: 16)
    }

    private var status: some View {
        HStack(spacing: 5) {
            Circle()
                .fill(fix?.demo == false ? OrbitStyle.aqua : OrbitStyle.gold)
                .frame(width: 6, height: 6)
                .accessibilityHidden(true)
            Text(statusTitle).font(.caption.bold())
        }
        .foregroundStyle(.white)
        .accessibilityIdentifier("iss-status")
    }

    var statusTitle: String {
        guard let fix else { return english ? "Not yet launched" : "Aún no había despegado" }
        return fix.demo ? (english ? "Demo orbit" : "Órbita de ejemplo")
            : (english ? "Estimated position" : "Posición estimada")
    }

    private var source: String {
        guard let fix else {
            var style = Date.FormatStyle.dateTime.day().month(.wide).year().locale(locale)
            style.timeZone = .gmt
            let launch = StationOrbit.launchDate.formatted(style) + " (UTC)"
            return english ? "The first piece launched on \(launch)." : "La primera pieza despegó el \(launch)."
        }
        guard let epoch = fix.epoch else {
            return english ? "The path and numbers are an example for this time."
                : "La ruta y las cifras son un ejemplo para esta hora."
        }
        let stamp = epoch.formatted(.dateTime.day().month(.abbreviated).year().hour().minute().locale(locale))
        return english ? "Orbital data from \(fix.source) · \(stamp)" : "Datos orbitales de \(fix.source) · \(stamp)"
    }

    private func metric(_ label: String, _ value: String) -> some View {
        VStack(alignment: .leading, spacing: 1) {
            Text(label).font(.caption2).foregroundStyle(.white.opacity(0.74))
            Text(value).font(.caption.bold().monospacedDigit())
        }
        .accessibilityElement(children: .combine)
    }

    private func coordinates(_ fix: StationFix) -> String {
        func coordinate(_ value: Double, positive: String, negative: String) -> String {
            "\(abs(value).formatted(.number.precision(.fractionLength(2)).locale(locale)))° \(value < 0 ? negative : positive)"
        }
        let latitude = coordinate(fix.latitude, positive: "N", negative: "S")
        let longitude = coordinate(fix.longitude, positive: "E", negative: english ? "W" : "O")
        return "\(latitude)  ·  \(longitude)"
    }

    private func integer(_ value: Double) -> String {
        value.formatted(.number.precision(.fractionLength(0)).locale(locale))
    }
}

private struct StationGroundMap: View {
    let fix: StationFix
    let route: StationRoute?
    let english: Bool

    private static let image = SolarArt.mapURL("earth_daymap")
        .flatMap { UIImage(contentsOfFile: $0.path) }

    var body: some View {
        ZStack {
            Color(red: 0.13, green: 0.23, blue: 0.38)
            if let image = Self.image {
                Image(uiImage: image).resizable().brightness(-0.15)
            }
            Canvas { graphics, size in
                func map(_ point: StationFix) -> CGPoint {
                    CGPoint(x: (180 + point.longitude) / 360 * size.width,
                            y: (90 - point.latitude) / 180 * size.height)
                }
                let samples = route?.samples ?? []
                var previous: CGPoint?
                var path = Path()
                for sample in samples {
                    let next = map(sample.fix)
                    if let previous, abs(previous.x - next.x) < size.width / 2 {
                        path.addLine(to: next)
                    } else {
                        path.move(to: next)
                    }
                    previous = next
                }
                graphics.stroke(path, with: .color(OrbitStyle.gold), style: StrokeStyle(lineWidth: 1.35, dash: [4, 3]))
                let center = map(fix)
                let halo = CGRect(x: center.x - 7, y: center.y - 7, width: 14, height: 14)
                let dot = CGRect(x: center.x - 3.5, y: center.y - 3.5, width: 7, height: 7)
                graphics.fill(Path(ellipseIn: halo), with: .color(OrbitStyle.gold.opacity(0.30)))
                graphics.fill(Path(ellipseIn: dot), with: .color(OrbitStyle.gold))
                graphics.stroke(Path(ellipseIn: dot), with: .color(OrbitStyle.night), lineWidth: 1)
            }
        }
        .aspectRatio(2, contentMode: .fit)
        .clipShape(.rect(cornerRadius: 8))
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(english ? "ISS position and path on the world map" : "Posición y trayectoria de la ISS en el mapa del mundo")
    }
}

private enum StationPlaces {
    private struct Place: Decodable, Sendable {
        let spanish, english: String
        let latitude, longitude: Double

        init(from decoder: any Decoder) throws {
            var row = try decoder.unkeyedContainer()
            spanish = try row.decode(String.self)
            english = try row.decode(String.self)
            _ = try row.decode(String.self)
            latitude = try row.decode(Double.self)
            longitude = try row.decode(Double.self)
        }
    }

    private static let places: [Place] = {
        guard let url = Bundle.main.url(forResource: "cities", withExtension: "json"),
              let data = try? Data(contentsOf: url) else { return [] }
        return (try? JSONDecoder().decode([Place].self, from: data)) ?? []
    }()

    static func closest(latitude: Double, longitude: Double) -> (english: String, spanish: String, distance: Double)? {
        let radians = Double.pi / 180
        var best = Double.infinity
        var result: Place?
        for place in places {
            let y = sin((latitude - place.latitude) * radians / 2)
            let x = sin((longitude - place.longitude) * radians / 2)
            let value = y * y + cos(latitude * radians) * cos(place.latitude * radians) * x * x
            if value < best {
                best = value
                result = place
            }
        }
        guard let result else { return nil }
        return (result.english, result.spanish, 12_742 * asin(sqrt(min(1, best))))
    }
}
