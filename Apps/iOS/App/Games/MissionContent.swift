import SwiftUI

enum Adventure: String, CaseIterable, Identifiable {
    case classic, planets, moons, detective, ISS

    var id: String { rawValue }

    func title(_ english: Bool) -> String {
        switch self {
        case .classic: english ? "Grand tour" : "Gran viaje"
        case .planets: english ? "Planet trip" : "Viaje planetario"
        case .moons: english ? "Mystery moons" : "Lunas misteriosas"
        case .detective: english ? "Space detectives" : "Detectives del espacio"
        case .ISS: english ? "ISS missions" : "Misiones de la ISS"
        }
    }

    var glyph: String {
        switch self {
        case .classic: "paperplane.fill"
        case .planets: "globe.americas.fill"
        case .moons: "moon.stars.fill"
        case .detective: "magnifyingglass"
        case .ISS: "antenna.radiowaves.left.and.right"
        }
    }

    var tint: Color {
        switch self {
        case .classic, .ISS: GameTheme.cyan
        case .planets: GameTheme.violet
        case .moons: GameTheme.gold
        case .detective: GameTheme.coral
        }
    }

    func questions(in catalog: Education) -> [Question] {
        catalog.missions.filter { question in
            self == .classic ? question.topic == nil || question.topic == "ISS" : question.topic == rawValue
        }
    }
}

extension Question {
    var starID: String {
        (["quiz", topic ?? "classic", answer] + options.sorted()).joined(separator: ":")
    }
}

enum FieldQuest: String, CaseIterable, Identifiable {
    case rings, sizes, texture, eclipses, station, jupiter

    var id: String { "quest:" + rawValue }

    static var starIDs: Set<String> { Set(allCases.map(\.id)) }

    func title(_ english: Bool) -> String {
        switch self {
        case .rings: english ? "Find the rings" : "Encuentra los anillos"
        case .sizes: english ? "Size lineup" : "Fila por tamaño"
        case .texture: english ? "Mystery planet" : "Planeta misterioso"
        case .eclipses: english ? "Eclipse time travel" : "Viaje a los eclipses"
        case .station: english ? "Station rendezvous" : "Encuentro con la estación"
        case .jupiter: english ? "Jupiter expedition" : "Expedición a Júpiter"
        }
    }

    func instruction(_ english: Bool) -> String {
        switch self {
        case .rings:
            english
            ? "Find Saturn in the solar system and open its fact card."
            : "Busca Saturno en el sistema solar y abre su ficha."
        case .sizes:
            english
            ? "Tap each planet in order, from smallest to largest. Check the diameters if you need a clue."
            : "Toca los planetas en orden, de menor a mayor. Mira sus diámetros si necesitas una pista."
        case .texture:
            english
            ? "Look at this surface map. Which planet does it show?"
            : "Observa este mapa de la superficie. ¿De qué planeta es?"
        case .eclipses:
            english
            ? "Go to Events and replay a solar eclipse and a lunar eclipse."
            : "Ve a Eventos y revive un eclipse solar y un eclipse lunar."
        case .station:
            english
            ? "Open the International Space Station tracker to find the station in orbit."
            : "Abre el rastreador de la Estación Espacial Internacional para encontrarla en órbita."
        case .jupiter:
            english
            ? "Visit Jupiter and open a fact card for each of its four big moons."
            : "Visita Júpiter y abre la ficha de cada una de sus cuatro lunas grandes."
        }
    }

    var glyph: String {
        switch self {
        case .rings: "circle.hexagongrid.fill"
        case .sizes: "chart.bar.xaxis"
        case .texture: "viewfinder"
        case .eclipses: "moonphase.new.moon"
        case .station: Adventure.ISS.glyph
        case .jupiter: "sparkle.magnifyingglass"
        }
    }

    var tint: Color {
        switch self {
        case .rings, .station: GameTheme.cyan
        case .sizes, .eclipses: GameTheme.violet
        case .texture: GameTheme.coral
        case .jupiter: GameTheme.gold
        }
    }

    var bodyIDs: [String] {
        switch self {
        case .rings: ["Saturn"]
        case .station: ["ISS"]
        case .jupiter: ["Jupiter", "Io", "Europa", "Ganymede", "Callisto"]
        case .sizes, .texture, .eclipses: []
        }
    }

    var eventIDs: [String] { self == .eclipses ? ["solar", "lunar"] : [] }
}
