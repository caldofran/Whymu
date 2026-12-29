import SwiftUI

struct OptionsView: View {
    @AppStorage("english") private var english = false
    @AppStorage("effects") private var effects = true
    @AppStorage("haptics") private var haptics = true
    @AppStorage("labels") private var labels = true
    @AppStorage("paths") private var paths = true
    @AppStorage("belt") private var belt = true
    @AppStorage("proportional") private var proportional = false

    var body: some View {
        NavigationStack {
            Form {
                Picker(english ? "Language" : "Idioma", selection: $english) {
                    Text("Español").tag(false)
                    Text("English").tag(true)
                }.pickerStyle(.segmented)
                Section {
                    Toggle(english ? "Object names" : "Nombres", isOn: $labels)
                    Toggle(english ? "Orbits" : "Órbitas", isOn: $paths)
                    Toggle(english ? "Asteroid belt" : "Cinturón de asteroides", isOn: $belt)
                    Toggle(
                        english ? "Proportional distances" : "Distancias proporcionales", isOn: $proportional)
                } footer: {
                    Text(
                        english
                            ? "The map enlarges objects and brings distant planets closer. Turn on proportional distances to see the gaps between planets."
                            : "El mapa agranda los astros y acerca los planetas lejanos. Activa las distancias proporcionales para comparar el espacio entre planetas."
                    )
                }
                Section {
                    Toggle(english ? "Sound effects" : "Efectos de sonido", isOn: $effects)
                    Toggle(english ? "Haptic feedback" : "Vibración", isOn: $haptics)
                }
                Section(english ? "Flight guide" : "Guía de vuelo") {
                    Label(
                        english
                            ? "Tap to explore. Drag to turn, pinch to zoom and slide two fingers to move."
                            : "Toca para explorar. Arrastra para girar, pellizca para acercarte y desliza dos dedos para moverte.",
                        systemImage: "hand.draw")
                    Label(
                        english
                            ? "Tap the date to travel through time. Now returns to today."
                            : "Toca la fecha para viajar en el tiempo. Ahora te trae de vuelta.",
                        systemImage: "clock")
                    Label(
                        english
                            ? "Choose an adventure, read a hint and try again. Tap the astronaut to change explorers."
                            : "Elige una aventura, lee una pista y vuelve a intentarlo. Toca el astronauta para cambiar de explorador.",
                        systemImage: "star")
                    Label(
                        english
                            ? "Use the arrow keys to rotate, + and − to zoom, 0 to reset and Space to pause."
                            : "Usa las flechas para girar, + y − para acercar o alejar, 0 para centrar y espacio para pausar.",
                        systemImage: "keyboard")
                }
                NavigationLink(english ? "Sources and licenses" : "Fuentes y licencias") {
                    Credits(english: english)
                }
            }
            .navigationTitle(english ? "Settings" : "Ajustes")
            .toolbar { CloseSheet(english: english) }
        }.orbitSheet()
    }
}

private struct Credits: View {
    let english: Bool
    var body: some View {
        List {
            Section(english ? "Simulation" : "Simulación") {
                Text(
                    "Astronomy Engine · Don Cross\nSGP4 · aholinch\nCelesTrak · Where the ISS at?\nNASA Science · Natural Earth"
                )
                Text(
                    english
                        ? "The ISS position is an estimate based on recent orbital data. Outside the validity window the app shows a demo."
                        : "La posición de la ISS se estima con datos orbitales recientes. Fuera del intervalo de validez se muestra una demostración."
                )
            }
            Section(english ? "Maps" : "Mapas") {
                Text("Solar System Scope · CC BY 4.0\nUSGS · JPL · Caltech\nPluto · NASA/JHUAPL/SwRI")
                Text(
                    "Ganymede · Askaniy Anpilogov, USGS, Björn Jónsson, NASA/JPL-Caltech/SwRI/MSSS, Brian Swift · JPEG · CC BY-SA 3.0"
                )
                source("CC BY 4.0", address: "https://creativecommons.org/licenses/by/4.0/")
                source("CC BY-SA 3.0", address: "https://creativecommons.org/licenses/by-sa/3.0/")
                source(english ? "Sources and credits" : "Fuentes y créditos",
                       address: "https://github.com/caldofran/Whymu#data-and-visual-credits")
            }
            ForEach(["LICENSE-AstronomyEngine", "LICENSE-SGP4", "licenses.txt"], id: \.self) { name in
                if let url = Bundle.main.url(forResource: name, withExtension: nil),
                    let text = try? String(contentsOf: url, encoding: .utf8)
                {
                    NavigationLink(name) {
                        ScrollView { Text(text).font(.caption).textSelection(.enabled).padding() }
                    }
                }
            }
        }
        .navigationTitle(english ? "About Whymu" : "Acerca de Whymu")
    }

    private func source(_ name: String, address: String) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(name).font(.headline)
            Text(verbatim: address)
                .font(.subheadline)
                .textSelection(.enabled)
        }
    }
}
