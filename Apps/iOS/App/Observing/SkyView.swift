import AstronomyKit
import SwiftUI
import UIKit
import simd

private struct SkySite: Decodable, Equatable, Identifiable {
    let spanish: String
    let english: String
    let coordinates: SkyCoordinates

    var id: String { "\(english)-\(coordinates.latitude)-\(coordinates.longitude)" }

    init(spanish: String, english: String, coordinates: SkyCoordinates) {
        self.spanish = spanish
        self.english = english
        self.coordinates = coordinates
    }

    init(from decoder: any Decoder) throws {
        var row = try decoder.unkeyedContainer()
        spanish = try row.decode(String.self)
        english = try row.decode(String.self)
        _ = try row.decode(String.self)
        coordinates = try SkyCoordinates(latitude: row.decode(Double.self), longitude: row.decode(Double.self))
    }

    func title(_ useEnglish: Bool) -> String { useEnglish ? english : spanish }

    static let cities: [SkySite] = {
        guard let url = Bundle.main.url(forResource: "cities", withExtension: "json"),
              let data = try? Data(contentsOf: url) else { return [] }
        return (try? JSONDecoder().decode([SkySite].self, from: data)) ?? []
    }()

    static let initial = cities.first { $0.english == "Madrid" }
        ?? Self(spanish: "Madrid", english: "Madrid", coordinates: .init(latitude: 40.4, longitude: -3.7))
}

private struct SkyBody: Identifiable {
    let id: String
    let direction: SIMD2<Double>

    var azimuth: Double { direction.x }
    var altitude: Double { direction.y }
    var vector: SIMD3<Double> { SkyPose.vector(azimuth: azimuth, altitude: altitude) }
}

struct SkyView: View {
    let english: Bool
    @Environment(\.dismiss) private var dismiss
    @Environment(\.scenePhase) private var scenePhase
    @State private var sensors = SkySensors()
    @State private var site = SkySite.initial
    @State private var targets: [SkyBody] = []
    @State private var sunDirection: SIMD3<Double>?
    @State private var orientation: UIInterfaceOrientation = .portrait
    @State private var bearing = 180.0
    @State private var elevation = 22.0
    @State private var detailID: String?
    @State private var chooseLocation = false
    @State private var showObjects = false
    @GestureState private var drag = CGSize.zero

    private var moving: Bool {
        [.waiting, .trueNorth, .magneticNorth].contains(sensors.motionState)
    }

    // Keep targets near the Sun out of the pointing game. Manual exploration remains available.
    private var chartTargets: [SkyBody] {
        guard moving, let sunDirection else { return targets }
        return targets.filter { simd_dot($0.vector, sunDirection) < cos(20 * Double.pi / 180) }
    }

    private var pose: SkyPose {
        if let matrix = sensors.matrix { return SkyPose(matrix: matrix, orientation: orientation) }
        return SkyPose(azimuth: bearing - drag.width * 0.30,
                       altitude: min(86, max(0, elevation + drag.height * 0.30)))
    }

    var body: some View {
        VStack(spacing: 0) {
            header
            skyWindow
                .frame(minHeight: 128)
            controls
        }
        .background(OrbitStyle.night.ignoresSafeArea())
        .fontDesign(.rounded)
        .foregroundStyle(.white)
        .preferredColorScheme(.dark)
        .task(id: site) {
            while !Task.isCancelled {
                let directions = Astronomy.sky(Date(), latitude: site.coordinates.latitude, longitude: site.coordinates.longitude)
                sunDirection = directions["Sun"].map { SkyPose.vector(azimuth: $0.x, altitude: $0.y) }
                targets = directions
                    .filter { $0.key != "Sun" && $0.value.y >= 0 }
                    .map { SkyBody(id: $0.key, direction: $0.value) }
                    .sorted { $0.altitude > $1.altitude }
                try? await Task.sleep(for: .seconds(10))
            }
        }
        .onChange(of: sensors.coordinates) { _, value in
            guard let value else { return }
            site = SkySite(spanish: "Mi ubicación", english: "My location", coordinates: value)
            if moving { sensors.startMotion(needsTrueNorth: true) }
        }
        .onChange(of: scenePhase) { _, phase in
            if phase == .background { stopSensors() }
        }
        .onDisappear(perform: stopSensors)
        .sheet(isPresented: $chooseLocation) {
            SkyLocationPicker(english: english) { choice in
                sensors.stopLocation()
                site = choice
                if moving { sensors.startMotion(needsTrueNorth: false) }
            }
        }
        .sheet(isPresented: $showObjects) {
            objectList
        }
    }

    private var header: some View {
        HStack {
            VStack(alignment: .leading, spacing: 4) {
                Text(english ? "Sky view" : "Mapa del cielo")
                    .font(.title2.bold())
                    .accessibilityAddTraits(.isHeader)
                Label(site.title(english), systemImage: "location")
                    .font(.subheadline)
                    .foregroundStyle(OrbitStyle.aqua)
            }
            Spacer()
            Button(english ? "Done" : "Listo") { dismiss() }
                .font(.body.bold())
                .padding(.horizontal, 12)
                .frame(minHeight: 44)
                .background(OrbitStyle.panel, in: .capsule)
                .buttonStyle(.plain)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 8)
    }

    private var skyWindow: some View {
        GeometryReader { proxy in
            let currentPose = pose
            let size = proxy.size
            ZStack {
                LinearGradient(colors: [Color(red: 0.04, green: 0.07, blue: 0.20), OrbitStyle.night],
                               startPoint: .bottom, endPoint: .top)
                SkyGrid(pose: currentPose, english: english)
                ForEach(chartTargets) { target in
                    if let point = currentPose.project(target.vector, into: size),
                       CGRect(origin: .zero, size: size).insetBy(dx: 30, dy: 17).contains(point) {
                        Button {
                            detailID = detailID == target.id ? nil : target.id
                            AppFeedback.tap()
                        } label: {
                            Label(bodyName(target.id), systemImage: target.id == "Moon" ? "moon.fill" : "circle.fill")
                                .font(.caption.bold())
                                .lineLimit(1)
                                .foregroundStyle(detailID == target.id ? OrbitStyle.gold : OrbitStyle.aqua)
                                .padding(.horizontal, 8)
                                .frame(minHeight: 44)
                                .background(OrbitStyle.night.opacity(0.82), in: .capsule)
                        }
                        .buttonStyle(.plain)
                        .accessibilityValue(altitudeLabel(target))
                        .position(point)
                    }
                }
                Image(systemName: "plus")
                    .font(.system(size: 24, weight: .light))
                    .foregroundStyle(.white.opacity(0.6))
                    .allowsHitTesting(false)
                    .accessibilityHidden(true)
                if let detailID, let target = chartTargets.first(where: { $0.id == detailID }) {
                    VStack {
                        Spacer()
                        HStack(spacing: 8) {
                            OrbIcon(id: detailID, size: 28)
                            Text(bodyName(detailID)).font(.subheadline.bold())
                            Text(altitudeLabel(target)).font(.caption).foregroundStyle(OrbitStyle.aqua)
                            RoundKey(symbol: "xmark", label: english ? "Close details" : "Cerrar detalles") { self.detailID = nil }
                        }
                        .padding(.leading, 9)
                        .orbitPanel(radius: 18)
                        .padding(.bottom, 8)
                    }
                    .padding(.horizontal, 8)
                }
            }
            .clipped()
            .contentShape(Rectangle())
            .gesture(
                DragGesture()
                    .updating($drag) { value, state, _ in
                        if !moving { state = value.translation }
                    }
                    .onEnded { value in
                        guard !moving else { return }
                        bearing = (bearing - value.translation.width * 0.30).truncatingRemainder(dividingBy: 360)
                        elevation = min(86, max(0, elevation + value.translation.height * 0.30))
                    }
            )
            .background { SkyOrientationReader(orientation: $orientation) }
        }
        .accessibilityIdentifier("sky.chart")
    }

    private var controls: some View {
        ViewThatFits(in: .horizontal) {
            HStack(alignment: .center, spacing: 16) {
                VStack(alignment: .leading, spacing: 4) { notices }
                buttons
            }
            VStack(alignment: .leading, spacing: 5) {
                notices
                ViewThatFits(in: .horizontal) {
                    buttons
                    VStack(alignment: .leading, spacing: 4) {
                        HStack(spacing: 4) { locationButton; motionButton }
                        objectsButton
                    }
                }
            }
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 8)
    }

    @ViewBuilder
    private var notices: some View {
        Text(statusLine)
            .font(.caption.bold())
            .foregroundStyle(OrbitStyle.aqua)
        Text(english ? "Never look directly at the Sun or point your camera at it."
                     : "Nunca mires directamente al Sol ni apuntes la cámara hacia él.")
            .font(.caption)
            .foregroundStyle(OrbitStyle.gold)
            .fixedSize(horizontal: false, vertical: true)
    }

    private var statusLine: String {
        if sensors.locationState == .unavailable {
            return english ? "Location unavailable. Choose a city or enter coordinates." : "Ubicación no disponible. Elige una ciudad o escribe las coordenadas."
        }
        if sensors.locationState == .waiting {
            return english ? "Finding your location…" : "Buscando tu ubicación…"
        }
        switch sensors.motionState {
        case .unavailable:
            return english ? "Motion unavailable. Drag to move around the sky." : "Movimiento no disponible. Arrastra para recorrer el cielo."
        case .waiting:
            return english ? "Starting the compass…" : "Iniciando la brújula…"
        case .trueNorth:
            return english ? "Move your device to see estimated positions." : "Mueve el dispositivo para ver las posiciones estimadas."
        case .magneticNorth:
            return english ? "Magnetic compass · approximate directions" : "Brújula magnética · direcciones aproximadas"
        case .manual:
            return english ? "Practice sky · drag to look around" : "Cielo de práctica · arrastra para mirar"
        }
    }

    private var buttons: some View {
        HStack(spacing: 4) { locationButton; motionButton; objectsButton }
    }

    private var locationButton: some View {
        Menu {
            Button { chooseLocation = true } label: {
                Label(english ? "Choose a location" : "Elegir ubicación", systemImage: "map")
            }
            Button { sensors.requestLocation() } label: {
                Label(english ? "Use my location" : "Usar mi ubicación", systemImage: "location")
            }
            .disabled(sensors.locationState == .waiting)
        } label: {
            controlLabel(english ? "Location" : "Ubicación", "location")
        }
        .accessibilityIdentifier("sky.location")
    }

    private var motionButton: some View {
        Button {
            if moving { sensors.stopMotion() }
            else { sensors.startMotion(needsTrueNorth: sensors.coordinates == site.coordinates) }
        } label: {
            controlLabel(moving ? (english ? "Drag" : "Arrastrar") : (english ? "Motion" : "Movimiento"),
                         moving ? "hand.draw" : "gyroscope")
        }
        .buttonStyle(.plain)
        .accessibilityIdentifier("sky.motion")
    }

    private var objectsButton: some View {
        Button { showObjects = true } label: {
            controlLabel(english ? "Objects" : "Objetos", "list.bullet")
        }
        .buttonStyle(.plain)
        .accessibilityIdentifier("sky.objects")
    }

    private func controlLabel(_ title: String, _ symbol: String) -> some View {
        Label(title, systemImage: symbol)
            .font(.subheadline.bold())
            .padding(.horizontal, 10)
            .frame(minHeight: 44)
            .background(OrbitStyle.panel, in: .rect(cornerRadius: 12))
    }

    private var objectList: some View {
        NavigationStack {
            List {
                ForEach(targets) { target in
                    Button {
                        sensors.stopMotion()
                        bearing = target.azimuth
                        elevation = min(86, target.altitude)
                        detailID = target.id
                        showObjects = false
                    } label: {
                        HStack {
                            OrbIcon(id: target.id, size: 32)
                            Text(bodyName(target.id)).font(.headline)
                            Spacer()
                            Text(altitudeLabel(target)).foregroundStyle(OrbitStyle.aqua)
                        }
                    }
                }
                if targets.isEmpty {
                    Text(english ? "The Moon and planets are below the horizon here." : "La Luna y los planetas están bajo el horizonte aquí.")
                }
                Text(english ? "Clouds and daylight can hide these objects. Some planets need a telescope."
                             : "Las nubes y la luz del día pueden ocultar estos objetos. Para ver algunos planetas hace falta un telescopio.")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
                VStack(alignment: .leading, spacing: 4) {
                    Text(english ? "Sun safety from NASA" : "Seguridad solar de la NASA")
                        .font(.headline)
                    Text(english
                         ? "Never look directly at the Sun. Regular sunglasses cannot protect your eyes. Never aim a camera, telescope or binoculars at the Sun."
                         : "Nunca mires directamente al Sol. Las gafas de sol normales no protegen tus ojos. Nunca apuntes al Sol con una cámara, un telescopio ni unos prismáticos.")
                    Text(verbatim: "https://science.nasa.gov/eclipses/safety/")
                        .textSelection(.enabled)
                }
                .font(.footnote)
            }
            .navigationTitle(english ? "Above the horizon" : "Sobre el horizonte")
            .toolbar { CloseSheet(english: english) }
        }
        .orbitSheet()
    }

    private func bodyName(_ id: String) -> String { Catalog.shared.content(english).info[id]?.name ?? id }

    private func altitudeLabel(_ target: SkyBody) -> String {
        let degrees = Int(target.altitude.rounded())
        return english ? "\(degrees)° high" : "\(degrees)° de altura"
    }

    private func stopSensors() {
        sensors.stopMotion()
        sensors.stopLocation()
    }
}

private struct SkyGrid: View {
    let pose: SkyPose
    let english: Bool

    var body: some View {
        Canvas { context, size in
            let cardinals = ["N", english ? "E" : "E", "S", english ? "W" : "O"]
            for altitude in [0.0, 30, 60] {
                var guide = Path()
                var started = false
                for degree in stride(from: 0, through: 360, by: 3) {
                    if let point = pose.project(SkyPose.vector(azimuth: Double(degree), altitude: altitude), into: size) {
                        if started { guide.addLine(to: point) }
                        else { guide.move(to: point) }
                        started = true
                    } else {
                        started = false
                    }
                }
                context.stroke(guide, with: .color(OrbitStyle.aqua.opacity(altitude == 0 ? 0.49 : 0.17)),
                               style: StrokeStyle(lineWidth: altitude == 0 ? 1.6 : 1, dash: altitude == 0 ? [] : [4, 6]))
            }
            for (index, label) in cardinals.enumerated() {
                let azimuth = Double(index) * 90
                if let point = pose.project(SkyPose.vector(azimuth: azimuth, altitude: 0), into: size) {
                    context.draw(Text(label).font(.caption.bold()).foregroundStyle(OrbitStyle.aqua),
                                 at: CGPoint(x: point.x, y: point.y + 13))
                }
            }
        }
        .accessibilityHidden(true)
    }
}

private struct SkyOrientationReader: UIViewRepresentable {
    @Binding var orientation: UIInterfaceOrientation

    func makeUIView(context: Context) -> OrientationView {
        OrientationView { orientation = $0 }
    }

    func updateUIView(_ uiView: OrientationView, context: Context) {}

    final class OrientationView: UIView {
        let update: (UIInterfaceOrientation) -> Void
        private var last: UIInterfaceOrientation?

        init(update: @escaping (UIInterfaceOrientation) -> Void) {
            self.update = update
            super.init(frame: .zero)
            isUserInteractionEnabled = false
        }

        required init?(coder: NSCoder) { nil }

        override func didMoveToWindow() {
            super.didMoveToWindow()
            refresh()
        }

        override func layoutSubviews() {
            super.layoutSubviews()
            refresh()
        }

        private func refresh() {
            guard let scene = window?.windowScene else { return }
            let orientation: UIInterfaceOrientation
            if #available(iOS 26, *) { orientation = scene.effectiveGeometry.interfaceOrientation }
            else { orientation = scene.interfaceOrientation }
            guard last != orientation else { return }
            last = orientation
            Task { @MainActor in update(orientation) }
        }
    }
}

private struct SkyLocationPicker: View {
    let english: Bool
    let choose: (SkySite) -> Void
    @Environment(\.dismiss) private var dismiss
    @State private var search = ""
    @State private var latitude = ""
    @State private var longitude = ""

    var body: some View {
        NavigationStack {
            List {
                Section(english ? "Coordinates" : "Coordenadas") {
                    TextField(english ? "Latitude (−90 to 90)" : "Latitud (−90 a 90)", text: $latitude)
                        .keyboardType(.numbersAndPunctuation)
                    TextField(english ? "Longitude (−180 to 180)" : "Longitud (−180 a 180)", text: $longitude)
                        .keyboardType(.numbersAndPunctuation)
                    Button(english ? "Use these coordinates" : "Usar estas coordenadas") {
                        if let custom { select(custom) }
                    }
                    .disabled(custom == nil)
                }
                Section(english ? "Cities" : "Ciudades") {
                    ForEach(cities) { city in
                        Button(city.title(english)) { select(city) }
                    }
                }
            }
            .navigationTitle(english ? "Sky location" : "Ubicación del cielo")
            .searchable(text: $search, prompt: english ? "Search cities" : "Buscar ciudades")
            .toolbar { CloseSheet(english: english) }
        }
        .orbitSheet()
    }

    private var cities: [SkySite] {
        SkySite.cities
            .filter { search.isEmpty || $0.spanish.localizedStandardContains(search) || $0.english.localizedStandardContains(search) }
            .sorted { $0.title(english).localizedStandardCompare($1.title(english)) == .orderedAscending }
    }

    private var custom: SkySite? {
        guard let north = number(latitude), (-90...90).contains(north),
              let east = number(longitude), (-180...180).contains(east) else { return nil }
        return SkySite(spanish: "Ubicación manual", english: "Manual location",
                       coordinates: .init(latitude: north, longitude: east))
    }

    private func number(_ entry: String) -> Double? {
        Double(entry.trimmingCharacters(in: .whitespacesAndNewlines).replacingOccurrences(of: ",", with: "."))
    }

    private func select(_ site: SkySite) {
        choose(site)
        dismiss()
    }
}
