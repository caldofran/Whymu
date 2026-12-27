import SwiftUI

struct DetailCard: View {
    let english: Bool
    let bodyID: String?
    let event: SpaceEvent?
    @Binding var model: Bool
    @Binding var expanded: Bool
    let choose: (String) -> Void
    let replay: (SpaceEvent) -> Void
    let events: () -> Void
    let missions: () -> Void
    let liveISS: () -> Void
    let close: () -> Void
    @State private var reader = Narrator()
    @State private var contentHeight: CGFloat?

    private var data: Education { Catalog.shared.content(english) }
    private var fact: FactCard? { bodyID.flatMap { data.info[$0] } }
    private var title: String { event?.name ?? fact?.name ?? "" }

    var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 8) {
                if let bodyID { OrbIcon(id: bodyID, size: 38) }
                Button {
                    withAnimation { expanded.toggle() }
                } label: {
                    HStack {
                        VStack(alignment: .leading, spacing: 2) {
                            if let event {
                                Text(event.date, format: .dateTime.day().month().year().hour().minute())
                                    .font(.caption.bold()).foregroundStyle(OrbitStyle.aqua)
                            } else if let fact {
                                Text(fact.type).font(.caption.bold()).foregroundStyle(OrbitStyle.aqua)
                            }
                            Text(title).font(.title3.bold()).minimumScaleFactor(0.75).lineLimit(2)
                                .accessibilityIdentifier("card.title")
                        }
                        Image(systemName: expanded ? "chevron.down" : "chevron.up").font(.caption)
                    }.frame(maxWidth: .infinity, alignment: .leading).contentShape(Rectangle())
                }.buttonStyle(.plain)
                RoundKey(
                    symbol: "speaker.wave.2.fill",
                    label: english ? "Read aloud or stop" : "Leer en voz alta o parar", tint: OrbitStyle.gold
                ) {
                    let text =
                        event?.description
                        ?? [fact?.intro, fact?.fact].compactMap { $0 }.joined(separator: " ")
                    reader.read(title + ". " + text, english: english)
                }
                RoundKey(symbol: "xmark", label: english ? "Close" : "Cerrar", action: close)
                    .accessibilityIdentifier("card.close")
            }.padding(.horizontal, 12).padding(.vertical, 8)
            if expanded {
                ScrollView {
                    VStack(alignment: .leading, spacing: 16) {
                        if let event {
                            eventContent(event)
                        } else if let fact, let bodyID {
                            bodyContent(fact, id: bodyID)
                        }
                    }.frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.horizontal, 18).padding(.bottom, 18)
                        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { height in
                            contentHeight = ceil(height)
                        }
                }
                .frame(maxHeight: contentHeight)
                .scrollBounceBehavior(.basedOnSize).id(title)
            }
        }
        .orbitPanel().onChange(of: title) { reader.stop() }.onChange(of: english) { reader.stop() }.onDisappear
        { reader.stop() }
    }

    @ViewBuilder private func eventContent(_ event: SpaceEvent) -> some View {
        Text(event.description).fixedSize(horizontal: false, vertical: true)
        if let file = event.diagram,
            let path = Bundle.main.path(forResource: file, ofType: "png", inDirectory: "Diagrams"),
            let image = UIImage(contentsOfFile: path)
        {
            Image(uiImage: image).resizable().scaledToFit().accessibilityLabel(event.diagramText ?? event.name)
            Text(
                english
                    ? "Diagram at the selected instant. Sizes and distances are illustrative."
                    : "Esquema del instante elegido. Tamaños y distancias ilustrativos."
            ).font(.caption).foregroundStyle(.secondary)
        } else if event.kind == nil {
            Text(
                english
                    ? "This is the modern station. It took many years to assemble."
                    : "Este es el modelo actual. Montar la estación llevó muchos años."
            ).font(.callout).foregroundStyle(.secondary)
            action(english ? "Track the ISS now" : "Ver la ISS ahora", "location.fill", liveISS)
        }
        action(english ? "Return to this moment" : "Volver al instante", "clock.arrow.circlepath") {
            replay(event)
        }
        action(english ? "More events" : "Más eventos", "calendar", events)
    }

    private func related(_ id: String) -> [String] {
        switch id {
        case "Earth": ["Moon", "ISS"]
        case "Moon", "ISS": ["Earth"]
        case "Jupiter": Array(OrbitStyle.moons.dropFirst())
        case "Belt": ["Mars", "Jupiter"]
        case "Io", "Europa", "Ganymede", "Callisto": ["Jupiter"]
        default: []
        }
    }

    @ViewBuilder private func bodyContent(_ fact: FactCard, id: String) -> some View {
        if id == "ISS" {
            action(
                model ? (english ? "Track ISS" : "Seguir la ISS") : (english ? "See station" : "Ver estación"),
                model ? "globe" : "cube"
            ) { model.toggle() }
            action(english ? "ISS missions" : "Misiones de la ISS", "star.fill", missions)
            action(english ? "ISS history" : "Historia de la ISS", "calendar", events)
        }
        Text(fact.intro)
        VStack(alignment: .leading, spacing: 6) {
            Label(english ? "Did you know?" : "¿Sabías que…?", systemImage: "sparkles")
                .foregroundStyle(OrbitStyle.gold).font(.headline)
            Text(fact.fact)
        }.padding(14).frame(maxWidth: .infinity, alignment: .leading).background(
            OrbitStyle.violet.opacity(0.25), in: .rect(cornerRadius: 18))
        HStack(alignment: .top) {
            stat(
                id == "ISS" ? (english ? "Width" : "Anchura") : (english ? "Diameter" : "Diámetro"),
                fact.diameter)
            stat(english ? "One orbit" : "Una vuelta", fact.period)
        }
        ForEach(related(id), id: \.self) { target in
            Button {
                choose(target)
            } label: {
                HStack {
                    OrbIcon(id: target, size: 34)
                    Text(data.info[target]?.name ?? target).fontWeight(.bold)
                    Spacer()
                    Image(systemName: "arrow.right")
                }.frame(minHeight: 44).contentShape(Rectangle())
            }.buttonStyle(.plain)
        }
        if let i = OrbitStyle.objects.firstIndex(of: id) {
            action(english ? "Next object" : "Siguiente astro", "arrow.right") {
                choose(OrbitStyle.objects[(i + 1) % OrbitStyle.objects.count])
            }
        }
    }

    private func stat(_ label: String, _ value: String) -> some View {
        VStack(alignment: .leading) {
            Text(label).foregroundStyle(.secondary).font(.caption)
            Text(value).font(.subheadline.bold())
        }.frame(maxWidth: .infinity, alignment: .leading)
    }

    private func action(_ title: String, _ symbol: String, _ run: @escaping () -> Void) -> some View {
        Button(action: run) {
            Label(title, systemImage: symbol).font(.headline)
                .frame(maxWidth: .infinity, minHeight: 46)
                .background(.white.opacity(0.10), in: .rect(cornerRadius: 16))
        }.buttonStyle(.plain)
    }
}
