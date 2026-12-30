import SwiftUI

enum MuseumStyle {
    static let ink = Color(red: 0.09, green: 0.21, blue: 0.29)
    static let secondaryInk = Color(red: 0.31, green: 0.34, blue: 0.32)
    static let wall = Color("MuseumWall")
    static let paper = Color(red: 1, green: 0.985, blue: 0.95)
    static let line = Color(red: 0.84, green: 0.77, blue: 0.64)
    static let blue = Color(red: 0.85, green: 0.91, blue: 0.92)
    static let clay = Color(red: 0.97, green: 0.88, blue: 0.79)
    static let amber = Color(red: 0.99, green: 0.80, blue: 0.41)
}

struct MuseumLobby: View {
    let restoredFocus: MuseumRoom?
    let openRoom: (MuseumRoom) -> Void
    let openProfiles: () -> Void
    let openPassport: () -> Void
    let openGuide: () -> Void

    @Environment(PlayerStore.self) private var players
    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.colorSchemeContrast) private var contrast
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.scenePhase) private var phase
    @AppStorage("english") private var english = false
    @AppStorage("museum.showGuide") private var showsGuide = true
    @FocusState private var keyboardFocus: MuseumRoom?
    @AccessibilityFocusState private var voiceOverFocus: MuseumRoom?
    @State private var didEnter = false
    @State private var opening: MuseumRoom?

    private var playingEntrance: Bool {
        restoredFocus == nil && !didEnter && !reduceMotion && showsGuide
    }

    var body: some View {
        GeometryReader { geometry in
            let wide = geometry.size.width >= 700 && !typeSize.isAccessibilitySize
            let tall = wide && geometry.size.height >= 860 && geometry.size.height > geometry.size.width
            ScrollView {
                VStack(alignment: .leading, spacing: wide ? 24 : 18) {
                    header
                    invitation(wide: wide, tall: tall)
                    let gallery = wide ? AnyLayout(HStackLayout(alignment: .top, spacing: 22)) :
                        AnyLayout(VStackLayout(spacing: 18))
                    gallery {
                        exhibit(.orbita, wide: wide, tall: tall)
                        exhibit(.anatomy, wide: wide, tall: tall)
                    }
                }
                .frame(maxWidth: 1050)
                .padding(.horizontal, wide ? 34 : 18)
                    .padding(.vertical, tall ? 38 : wide ? 22 : 14)
                .frame(maxWidth: .infinity)
            }
        }
        .background {
            LinearGradient(colors: [MuseumStyle.paper, MuseumStyle.wall], startPoint: .topLeading, endPoint: .bottomTrailing)
                .ignoresSafeArea()
        }
        .foregroundStyle(MuseumStyle.ink)
        .environment(\.colorScheme, .light)
        .disabled(opening != nil)
        .allowsHitTesting(!playingEntrance)
        .accessibilityHidden(playingEntrance)
        .overlayPreferenceValue(PliegueLanding.self) { anchor in
            if playingEntrance {
                PliegueEntrance(landing: anchor, english: english) { didEnter = true }
            }
        }
        .onChange(of: playingEntrance, initial: true) {
            if !playingEntrance { didEnter = true }
        }
        .onChange(of: phase) {
            if phase == .background { didEnter = true }
        }
        .onDisappear { opening = nil }
        .task(id: restoredFocus) {
            guard let restoredFocus else { return }
            await Task.yield()
            keyboardFocus = restoredFocus
            voiceOverFocus = restoredFocus
        }
    }

    private func invitation(wide: Bool, tall: Bool) -> some View {
        let layout = typeSize.isAccessibilitySize ? AnyLayout(VStackLayout(alignment: .leading, spacing: 8)) :
            AnyLayout(HStackLayout(alignment: .center, spacing: wide ? 24 : 10))
        return layout {
            VStack(alignment: .leading, spacing: tall ? 15 : 8) {
                Text(english ? "Where will you explore?" : "¿Qué quieres explorar?")
                    .font(.custom("Georgia-Bold", size: tall ? 51 : wide ? 39 : 28, relativeTo: .largeTitle))
                    .accessibilityAddTraits(.isHeader)
                    .fixedSize(horizontal: false, vertical: true)
                Text(guidePrompt)
                    .font(tall ? .title3 : .subheadline)
                    .foregroundStyle(MuseumStyle.secondaryInk)
                    .fixedSize(horizontal: false, vertical: true)
                guideToggle
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            if showsGuide { guideButton(width: tall ? 192 : wide ? 136 : 90) }
        }
        .frame(minHeight: tall ? 320 : nil, alignment: .leading)
    }

    private var guidePrompt: String {
        if restoredFocus != nil {
            return english ? "Return to a room or try the other one." : "Vuelve a una sala o prueba la otra."
        }
        return english ? "Tap a model to enter a room." : "Toca una maqueta para entrar."
    }

    @ViewBuilder private var header: some View {
        if typeSize.isAccessibilitySize {
            stackedHeader
        } else {
            ViewThatFits(in: .horizontal) {
                HStack(alignment: .center, spacing: 22) {
                    brand
                    Spacer(minLength: 4)
                    controls
                }
                stackedHeader
            }
        }
    }

    private var stackedHeader: some View {
        VStack(alignment: .leading, spacing: 14) {
            brand
            controls
        }
    }

    private var brand: some View {
        HStack(spacing: 12) {
            FoldedMuseumMark()
                .frame(width: 32, height: 28)
                .frame(width: 46, height: 46)
                .background(MuseumStyle.amber, in: .rect(cornerRadius: 13))
                .accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 1) {
                Text("Whymu")
                    .font(.title2.weight(.black))
                Text(english ? "The Museum of Why" : "El museo de los porqués")
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(MuseumStyle.secondaryInk)
            }
            .fixedSize(horizontal: !typeSize.isAccessibilitySize, vertical: true)
        }
        .accessibilityElement(children: .combine)
    }

    private var controls: some View {
        ViewThatFits(in: .horizontal) {
            HStack(spacing: 8) { controlButtons(showLabels: true) }
            HStack(spacing: 8) { controlButtons(showLabels: false) }
        }
        .buttonStyle(MuseumButtonStyle())
    }

    @ViewBuilder private func controlButtons(showLabels: Bool) -> some View {
        Button(action: openPassport) {
            HStack(spacing: 6) {
                Image(systemName: "book.closed.fill")
                if showLabels { Text(english ? "Passport" : "Pasaporte") }
            }
        }
        .accessibilityLabel(english ? "Passport" : "Pasaporte")
        .accessibilityIdentifier("museum.passport")

        Button(action: openProfiles) {
            HStack(spacing: 6) {
                Text(players.avatar)
                if showLabels && !typeSize.isAccessibilitySize {
                    Text(players.activeName).lineLimit(1).frame(maxWidth: 120)
                }
            }
        }
        .accessibilityLabel(english ? "Explorer profiles" : "Perfiles de explorador")
        .accessibilityValue(players.activeName)
        .accessibilityIdentifier("profiles")

        Button(english ? "ES" : "EN") { english.toggle() }
            .accessibilityLabel(english ? "Switch to Spanish" : "Cambiar a inglés")
            .accessibilityIdentifier("language")
    }

    private func exhibit(_ room: MuseumRoom, wide: Bool, tall: Bool) -> some View {
        let isOrbit = room == .orbita
        let question = isOrbit
            ? (english ? "Where will the Moon go?" : "¿Adónde irá la Luna?")
            : (english ? "What’s inside your body?" : "¿Qué hay dentro de tu cuerpo?")
        return Button {
            guard opening == nil else { return }
            AppFeedback.tap()
            // Finish the tap and show feedback before creating the first RealityKit view.
            withAnimation(.easeOut(duration: 0.12), completionCriteria: .removed) {
                opening = room
            } completion: {
                if opening == room { openRoom(room) }
            }
        } label: {
            VStack(alignment: .leading, spacing: 0) {
                Color.clear
                    .aspectRatio(tall ? 1.00 : wide ? 1.57 : 1.85, contentMode: .fit)
                    .overlay {
                        Image(uiImage: MuseumPreviews.image(for: room))
                            .resizable()
                            .aspectRatio(contentMode: tall ? .fit : .fill)
                            .accessibilityHidden(true)
                    }
                    .clipped()
                    .background(Color(uiColor: MuseumMaterial.uiColor(room.backdrop)))
                HStack(spacing: 12) {
                    VStack(alignment: .leading, spacing: 3) {
                        Text(room.title(english: english)).font(.title2.bold())
                        Text(question)
                            .font(.body.weight(.medium))
                            .foregroundStyle(MuseumStyle.secondaryInk)
                    }
                    .fixedSize(horizontal: false, vertical: true)
                    Spacer(minLength: 0)
                    Image(systemName: "arrow.right")
                        .font(.headline.weight(.semibold))
                        .opacity(opening == room ? 0 : 1)
                        .overlay {
                            if opening == room { ProgressView().tint(MuseumStyle.ink) }
                        }
                        .frame(width: 42, height: 42)
                        .background(isOrbit ? MuseumStyle.blue : MuseumStyle.clay, in: Circle())
                        .accessibilityHidden(true)
                }
                .padding(16)
            }
            .background(MuseumStyle.paper)
            .clipShape(.rect(cornerRadius: 24))
            .overlay {
                RoundedRectangle(cornerRadius: 24)
                    .strokeBorder(keyboardFocus == room || contrast == .increased ? MuseumStyle.ink : MuseumStyle.line,
                                  lineWidth: keyboardFocus == room ? 3 : 1)
            }
            .shadow(color: MuseumStyle.ink.opacity(0.10), radius: 12, x: 0, y: 7)
            .contentShape(.rect(cornerRadius: 24))
        }
        .buttonStyle(.plain)
        .focused($keyboardFocus, equals: room)
        .accessibilityFocused($voiceOverFocus, equals: room)
        .accessibilityLabel(room.title(english: english))
        .accessibilityHint(question)
        .accessibilityIdentifier(room.identifier)
    }

    private var guideToggle: some View {
        Toggle(isOn: $showsGuide) {
            Label(english ? "Guide" : "Guía", systemImage: showsGuide ? "checkmark.circle.fill" : "circle")
        }
        .toggleStyle(.button)
        .buttonStyle(MuseumButtonStyle())
        .accessibilityIdentifier("museum.guide.toggle")
    }

    private func guideButton(width: CGFloat) -> some View {
        Button(action: openGuide) {
            VStack(spacing: 0) {
                Image(uiImage: MuseumPreviews.kingfisher)
                    .resizable()
                    .scaledToFit()
                    .frame(width: width)
                    .opacity(playingEntrance ? 0 : 1)
                    .background(Color(uiColor: MuseumMaterial.uiColor(PliegueModel.backdrop)))
                    .anchorPreference(key: PliegueLanding.self, value: .bounds) { $0 }
                    .accessibilityHidden(true)
                HStack(spacing: 5) {
                    Text("Pliegue").font(.subheadline.bold())
                    Image(systemName: "arrow.up.right").font(.caption).accessibilityHidden(true)
                }
                .padding(.horizontal, 6)
                .frame(minHeight: 36)
            }
            .background(MuseumStyle.paper)
            .clipShape(.rect(cornerRadius: 16))
            .overlay {
                RoundedRectangle(cornerRadius: 16).strokeBorder(MuseumStyle.line, lineWidth: 1)
            }
            .contentShape(.rect(cornerRadius: 16))
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Pliegue")
        .accessibilityHint(english ? "Unfold the paper kingfisher" : "Desplegar el martín pescador de papel")
        .accessibilityIdentifier("museum.guide")
    }
}

private struct FoldedMuseumMark: View {
    var body: some View {
        Canvas { canvas, size in
            let blue = Color(red: 0.10, green: 0.36, blue: 0.61)
            let navy = MuseumStyle.ink
            let sky = Color(red: 0.14, green: 0.50, blue: 0.70)
            let facets: [(Color, [CGPoint])] = [
                (blue, [CGPoint(x: 0, y: 0.10), CGPoint(x: 0.26, y: 0.22),
                        CGPoint(x: 0.40, y: 0.71), CGPoint(x: 0.28, y: 0.89)]),
                (navy, [CGPoint(x: 0.28, y: 0.89), CGPoint(x: 0.5, y: 0.32),
                        CGPoint(x: 0.50, y: 0.61), CGPoint(x: 0.40, y: 0.89)]),
                (sky, [CGPoint(x: 0.50, y: 0.32), CGPoint(x: 0.72, y: 0.89),
                       CGPoint(x: 0.60, y: 0.89), CGPoint(x: 0.50, y: 0.61)]),
                (blue, [CGPoint(x: 0.60, y: 0.71), CGPoint(x: 0.78, y: 0.22),
                        CGPoint(x: 1, y: 0.10), CGPoint(x: 0.72, y: 0.89)]),
            ]
            for (color, points) in facets {
                let scaled = points.map { CGPoint(x: $0.x * size.width, y: $0.y * size.height) }
                let shape = Path { path in
                    path.addLines(scaled)
                    path.closeSubpath()
                }
                canvas.fill(shape, with: .color(color))
            }
        }
    }
}

struct MuseumButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.subheadline.weight(.bold))
            .foregroundStyle(MuseumStyle.ink)
            .padding(.horizontal, 11)
            .frame(minWidth: 44, minHeight: 44)
            .background(configuration.isPressed ? MuseumStyle.amber : MuseumStyle.paper, in: Capsule())
            .overlay { Capsule().strokeBorder(MuseumStyle.line, lineWidth: 1) }
            .contentShape(Capsule())
    }
}
