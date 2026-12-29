import SwiftUI
import UIKit

private enum AtlasPalette {
    static let canvas = Color(red: 245 / 255, green: 245 / 255, blue: 240 / 255)
    static let paper = Color(red: 1, green: 254 / 255, blue: 250 / 255)
    static let ink = Color(red: 19 / 255, green: 43 / 255, blue: 57 / 255)
    static let muted = Color(red: 68 / 255, green: 88 / 255, blue: 92 / 255)
    static let line = Color(red: 223 / 255, green: 231 / 255, blue: 225 / 255)
    static let stage = Color(red: 16 / 255, green: 36 / 255, blue: 58 / 255)
    static let mint = Color(red: 170 / 255, green: 234 / 255, blue: 209 / 255)
    static let teal = Color(red: 19 / 255, green: 98 / 255, blue: 84 / 255)
    static let paleMint = Color(red: 231 / 255, green: 246 / 255, blue: 238 / 255)
    static let wall = Color(red: 0.98, green: 0.95, blue: 0.89)
    static let clay = Color(red: 0.97, green: 0.88, blue: 0.79)
    static let sand = Color(red: 0.84, green: 0.77, blue: 0.64)
}

private enum AtlasSheet: String, Identifiable {
    case parts
    case info

    var id: String { rawValue }
}

private enum AtlasLoadPhase {
    case loading
    case ready
    case failed
}

struct AtlasExplorer: View {
    @Binding var english: Bool
    @Binding var state: AtlasState
    var onExit: (() -> Void)?
    var onProfiles: (() -> Void)?
    var onOpenArm: (() -> Void)?

    @Environment(\.dynamicTypeSize) private var typeSize
    @State private var sheet: AtlasSheet?
    @State private var phase: AtlasLoadPhase = .loading
    @State private var sceneAttempt = 0
    @State private var expanded = false
    @ScaledMetric(relativeTo: .largeTitle) private var titleSize = 34.0
    @ScaledMetric(relativeTo: .title2) private var compactTitleSize = 23.0

    private var inMuseum: Bool { onExit != nil || onProfiles != nil || onOpenArm != nil }

    var body: some View {
        GeometryReader { geometry in
            let size = geometry.size
            let broad = size.width >= 760
            let sideBySide = size.width >= 625 && size.width > size.height
            let inset: CGFloat = broad && !expanded ? 24 : 12

            VStack(spacing: broad ? 16 : 10) {
                if !expanded {
                    if inMuseum {
                        museumNavigation(showLabels: broad && !typeSize.isAccessibilitySize)
                    } else {
                        labHeader(broad: broad)
                    }
                }
                if inMuseum {
                    museumLayout(size: size, sideBySide: sideBySide)
                } else {
                    layout(size: size, inset: inset, sideBySide: sideBySide)
                }
            }
            .padding(.horizontal, inset)
            .padding(.top, broad ? 10 : 4)
            .padding(.bottom, broad ? 10 : 6)
        }
        .foregroundStyle(AtlasPalette.ink)
        .tint(AtlasPalette.teal)
        .background {
            if inMuseum {
                LinearGradient(colors: [AtlasPalette.paper, AtlasPalette.wall], startPoint: .topLeading,
                               endPoint: .bottomTrailing)
                    .ignoresSafeArea()
            } else {
                AtlasPalette.canvas.ignoresSafeArea()
            }
        }
        .background(alignment: .topLeading) {
            if !expanded, sheet == nil, let onExit {
                Button(action: onExit) { Color.clear.frame(width: 0, height: 0) }
                    .keyboardShortcut(.cancelAction)
                    .accessibilityHidden(true)
                    .allowsHitTesting(false)
            }
        }
        .environment(\.locale, Locale(identifier: english ? "en" : "es"))
        .sheet(item: $sheet) { destination in
            switch destination {
            case .parts:
                partsSheet
            case .info:
                infoSheet
            }
        }
        .onChange(of: state.selectedID) {
            guard let name = state.selected?.title(english) else { return }
            announce(name)
        }
        .onChange(of: state.layers.isEmpty) {
            if state.layers.isEmpty {
                announce(copy("Activa una capa para ver el cuerpo.", "Turn on a layer to see the body."))
            }
        }
    }

    private func copy(_ spanish: String, _ englishText: String) -> String {
        english ? englishText : spanish
    }

    private func announce(_ message: String) {
        UIAccessibility.post(notification: .announcement, argument: message)
    }

    private func layout(size: CGSize, inset: CGFloat, sideBySide: Bool) -> some View {
        let panelWidth = min(346, max(276, (size.width - 2 * inset) * 0.33))
        let stageHeight = max(175, size.height * (size.width >= 690 ? 0.59 : 0.47))
        let layout = sideBySide ? AnyLayout(HStackLayout(spacing: 16)) : AnyLayout(VStackLayout(spacing: 10))

        return layout {
            stage(showTag: expanded || (sideBySide ? size.height >= 485 : size.width >= 600))
                .frame(height: sideBySide || expanded ? nil : stageHeight)
            if !expanded {
                inspector(columns: !sideBySide && size.width >= 690)
                    .frame(width: sideBySide ? panelWidth : nil)
            }
        }
    }

    private func museumLayout(size: CGSize, sideBySide: Bool) -> some View {
        GeometryReader { available in
            if typeSize.isAccessibilitySize || (size.height < 500 && !sideBySide) {
                let viewportHeight = available.size.height
                let stageHeight = min(max(330, viewportHeight * 0.55), max(180, viewportHeight - 60))
                ScrollView {
                    VStack(spacing: 12) {
                        if !expanded { museumIntroduction(wide: false) }
                        stage(showTag: expanded)
                            .frame(height: expanded ? viewportHeight : stageHeight)
                        if !expanded { inspector(columns: false, scrolling: false) }
                    }
                }
                .scrollDisabled(expanded)
            } else {
                VStack(spacing: 12) {
                    if !expanded { museumIntroduction(wide: size.width >= 670) }
                    GeometryReader { content in
                        layout(size: content.size, inset: 0, sideBySide: sideBySide)
                    }
                }
            }
        }
    }

    private func museumNavigation(showLabels: Bool) -> some View {
        HStack(spacing: 8) {
            if let onExit {
                controlButton("door.left.hand.open", title: copy("Museo", "Museum"),
                              showTitle: !typeSize.isAccessibilitySize, action: onExit)
                    .accessibilityLabel(copy("Volver a la entrada", "Return to the entrance"))
                    .accessibilityIdentifier("museum.return")
                    .keyboardShortcut("[", modifiers: .command)
            }
            Spacer(minLength: 0)
            if let onProfiles {
                controlButton("person.crop.circle", title: copy("Perfiles", "Profiles"), showTitle: showLabels,
                              action: onProfiles)
                    .accessibilityLabel(copy("Perfiles de explorador", "Explorer profiles"))
                    .accessibilityIdentifier("profiles")
            }
            languageButton
            infoButton(showTitle: showLabels)
        }
    }

    private func museumIntroduction(wide: Bool) -> some View {
        let layout = wide ? AnyLayout(HStackLayout(spacing: 16)) :
            AnyLayout(VStackLayout(alignment: .leading, spacing: 10))

        return layout {
            HStack(spacing: 12) {
                Image(systemName: "figure.stand")
                    .font(.title2.weight(.semibold))
                    .frame(width: 46, height: 46)
                    .background(AtlasPalette.mint, in: .rect(cornerRadius: 13))
                    .accessibilityHidden(true)

                VStack(alignment: .leading, spacing: 2) {
                    Text(copy("Anatomía", "Anatomy"))
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(AtlasPalette.teal)
                    Text(copy("Atlas del cuerpo", "Body atlas"))
                        .font(.custom("Georgia-Bold", size: wide ? 34 : 27, relativeTo: .largeTitle))
                        .accessibilityAddTraits(.isHeader)
                }
                .fixedSize(horizontal: false, vertical: true)
            }
            .frame(maxWidth: .infinity, alignment: .leading)

            if let onOpenArm {
                armButton(action: onOpenArm)
                    .frame(maxWidth: wide ? 345 : .infinity)
            }
        }
    }

    private func armButton(action: @escaping () -> Void) -> some View {
        let title = copy("Brazo derecho", "Right arm")
        let note = copy("Dobla el codo y prueba el reto.", "Bend the elbow and try the challenge.")

        return Button(action: action) {
            HStack(spacing: 12) {
                VStack(alignment: .leading, spacing: 3) {
                    Text(title).font(.headline.weight(.bold))
                    Text(note).font(.subheadline).foregroundStyle(AtlasPalette.muted)
                }
                .fixedSize(horizontal: false, vertical: true)
                Spacer(minLength: 0)
                Image(systemName: "arrow.right")
                    .font(.headline.weight(.semibold))
                    .frame(width: 40, height: 40)
                    .background(AtlasPalette.paper, in: Circle())
                    .accessibilityHidden(true)
            }
            .padding(.horizontal, 14)
            .padding(.vertical, 9)
            .background(AtlasPalette.clay, in: .rect(cornerRadius: 16))
            .overlay {
                RoundedRectangle(cornerRadius: 16).strokeBorder(AtlasPalette.sand)
                    .allowsHitTesting(false)
            }
            .contentShape(.rect(cornerRadius: 16))
        }
        .buttonStyle(.plain)
        .accessibilityLabel(title)
        .accessibilityHint(note)
        .accessibilityIdentifier("anatomy.arm.open")
    }

    private func labHeader(broad: Bool) -> some View {
        HStack(spacing: broad ? 13 : 9) {
            Image(systemName: "figure.stand")
                .font(.system(size: broad ? 25 : 21, weight: .semibold))
                .foregroundStyle(AtlasPalette.ink)
                .frame(width: broad ? 58 : 40, height: broad ? 58 : 44)
                .background(AtlasPalette.mint, in: RoundedRectangle(cornerRadius: broad ? 18 : 13))
                .accessibilityHidden(true)

            VStack(alignment: .leading, spacing: 1) {
                Text(copy("Whymu · Anatomía", "Whymu · Anatomy"))
                    .font(.system(.caption, design: .rounded, weight: .bold))
                    .foregroundStyle(AtlasPalette.teal)
                Text(copy("El cuerpo en 3D", "The body in 3D"))
                    .font(.system(size: broad ? titleSize : compactTitleSize, weight: .black, design: .rounded))
                    .lineLimit(2)
                    .minimumScaleFactor(0.7)
                    .accessibilityAddTraits(.isHeader)
            }
            .layoutPriority(1)

            Spacer(minLength: 0)

            languageButton
            infoButton(showTitle: broad)
        }
        .frame(minHeight: 44)
    }

    private var languageButton: some View {
        Button { english.toggle() } label: {
            Text(english ? "ES" : "EN")
                .font(.system(.subheadline, design: .rounded, weight: .heavy))
                .modifier(AtlasHeaderControl(inMuseum: inMuseum))
        }
        .buttonStyle(.plain)
        .accessibilityLabel(copy("Cambiar a inglés", "Switch to Spanish"))
        .accessibilityIdentifier(inMuseum ? "language" : "lab.language")
    }

    private func infoButton(showTitle: Bool) -> some View {
        controlButton("info.circle", title: copy("Sobre el modelo", "About the model"), showTitle: showTitle) {
            sheet = .info
        }
        .accessibilityLabel(copy("Sobre el modelo", "About the model"))
        .accessibilityIdentifier("lab.info")
    }

    private func controlButton(
        _ icon: String, title: String, showTitle: Bool, action: @escaping () -> Void
    ) -> some View {
        Button(action: action) {
            let symbol = Image(systemName: icon)
                .font(.system(size: 19, weight: .semibold))
            Group {
                if showTitle {
                    ViewThatFits(in: .horizontal) {
                        Label(title, systemImage: icon)
                            .font(.system(.subheadline, design: .rounded, weight: .bold))
                            .fixedSize()
                            .padding(.horizontal, 13)
                        symbol
                    }
                } else {
                    symbol
                }
            }
            .modifier(AtlasHeaderControl(inMuseum: inMuseum))
        }
        .buttonStyle(.plain)
    }

    private func stage(showTag: Bool) -> some View {
        VStack(spacing: 0) {
            ZStack {
                AtlasScene(
                    state: $state,
                    onReady: { phase = .ready },
                    onFailure: { phase = .failed }
                )
                .id(sceneAttempt)
                .accessibilityHidden(true)
                .overlay {
                    Color.clear
                        .allowsHitTesting(false)
                        .accessibilityElement(children: .ignore)
                        .accessibilityLabel(copy("Modelo del cuerpo en 3D", "3D body model"))
                        .accessibilityValue(stageLabel)
                        .accessibilityHint(copy("Usa los controles de cámara o elige una parte de la lista.",
                                                "Use the camera controls or choose a part from the list."))
                        .accessibilityIdentifier("lab.scene")
                        .accessibilityHidden(phase != .ready)
                }

                if phase != .ready {
                    loadStatus
                } else if state.layers.isEmpty {
                    stageMessage(
                        "square.3.layers.3d",
                        copy("Activa una capa", "Turn on a layer"),
                        copy("Elige una capa para volver a ver el cuerpo.", "Choose a layer to see the body again.")
                    )
                    .allowsHitTesting(false)
                }
            }
            .overlay(alignment: .topLeading) {
                if showTag && phase == .ready && !state.layers.isEmpty {
                    stageTag
                }
            }
            .overlay(alignment: .topTrailing) {
                if expanded || phase == .ready {
                    expansionButton
                        .padding(12)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)

            cameraDock
                .padding(.bottom, 12)
        }
        .background(AtlasPalette.stage)
        .clipShape(RoundedRectangle(cornerRadius: 24))
        .overlay {
            RoundedRectangle(cornerRadius: 24).strokeBorder(.white.opacity(0.1))
                .allowsHitTesting(false)
        }
    }

    private var stageTag: some View {
        Group {
            if expanded, let part = state.selected {
                Text(part.title(english))
                    .accessibilityIdentifier("lab.selection")
            } else {
                Label(stageLabel, systemImage: state.isolated ? "viewfinder" : "cube.transparent")
                    .accessibilityHidden(true)
            }
        }
        .font(.system(.caption, design: .rounded, weight: .bold))
        .foregroundStyle(AtlasPalette.mint)
        .padding(.horizontal, 12)
        .padding(.vertical, 9)
        .background(.black.opacity(0.35), in: Capsule())
        .padding(16)
        .padding(.trailing, 48)
        .allowsHitTesting(false)
    }

    private var expansionButton: some View {
        let label = expanded ? copy("Salir de pantalla completa", "Exit full screen") :
            copy("Ver en pantalla completa", "View full screen")
        let icon = expanded ? "arrow.down.right.and.arrow.up.left" : "arrow.up.left.and.arrow.down.right"
        let shortcut = expanded ? KeyboardShortcut.cancelAction : KeyboardShortcut("f", modifiers: [])

        return Button {
            expanded.toggle()
        } label: {
            Image(systemName: icon)
                .font(.system(size: 16, weight: .semibold))
                .foregroundStyle(.white)
                .frame(width: 44, height: 44)
                .background(AtlasPalette.stage, in: RoundedRectangle(cornerRadius: 13))
                .overlay {
                    RoundedRectangle(cornerRadius: 13).strokeBorder(.white.opacity(0.3))
                        .allowsHitTesting(false)
                }
        }
        .buttonStyle(.plain)
        .keyboardShortcut(shortcut)
        .accessibilityLabel(label)
        .accessibilityIdentifier(expanded ? "lab.collapse" : "lab.expand")
        .help(label)
    }

    private var stageLabel: String {
        if state.layers.isEmpty { return copy("Sin capas visibles", "No visible layers") }
        if state.isolated { return copy("Parte aislada", "Isolated part") }
        if state.focusID != nil { return copy("Primer plano", "Close-up") }
        return copy("Cuerpo completo", "Whole body")
    }

    private var loadStatus: some View {
        VStack(spacing: 13) {
            if phase == .loading {
                ProgressView()
                    .tint(AtlasPalette.mint)
                    .accessibilityHidden(true)
                Text(copy("Cargando el cuerpo…", "Loading the body…"))
                    .font(.system(.headline, design: .rounded, weight: .bold))
                    .foregroundStyle(.white)
                    .accessibilityIdentifier("lab.loading")
            } else {
                stageMessage("exclamationmark.triangle", copy("El modelo no se abrió", "The model couldn’t open"),
                             copy("Vuelve a intentarlo para explorar el cuerpo.", "Try again to explore the body."))
                Button {
                    phase = .loading
                    sceneAttempt += 1
                } label: {
                    Text(copy("Reintentar", "Try again"))
                        .font(.system(.subheadline, design: .rounded, weight: .bold))
                        .padding(.horizontal, 20)
                        .frame(minHeight: 44)
                        .background(AtlasPalette.mint, in: Capsule())
                }
                .buttonStyle(.plain)
                .accessibilityIdentifier("lab.retry")
            }
        }
        .padding(16)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(AtlasPalette.stage)
    }

    private func stageMessage(_ icon: String, _ title: String, _ note: String) -> some View {
        VStack(spacing: 7) {
            Image(systemName: icon)
                .font(.system(size: 24, weight: .medium))
                .foregroundStyle(AtlasPalette.mint)
                .accessibilityHidden(true)
            Text(title)
                .font(.system(.headline, design: .rounded, weight: .bold))
                .foregroundStyle(.white)
            Text(note)
                .font(.subheadline)
                .foregroundStyle(.white.opacity(0.8))
        }
        .multilineTextAlignment(.center)
        .padding(.horizontal, 8)
    }

    private var cameraDock: some View {
        HStack(spacing: 2) {
            cameraButton("rotate.left", copy("Girar a la izquierda", "Turn left"), "left", .leftArrow) {
                state.yaw -= .pi / 8
            }
            cameraButton("rotate.right", copy("Girar a la derecha", "Turn right"), "right", .rightArrow) {
                state.yaw += .pi / 8
            }
            dockDivider
            cameraButton("minus", copy("Alejar", "Zoom out"), "zoomOut", "-",
                         enabled: state.zoom > AtlasState.zoomRange.lowerBound) {
                state.zoom = max(AtlasState.zoomRange.lowerBound, state.zoom / 1.25)
            }
            cameraButton("plus", copy("Acercar", "Zoom in"), "zoomIn", "+",
                         enabled: state.zoom < AtlasState.zoomRange.upperBound) {
                state.zoom = min(AtlasState.zoomRange.upperBound, state.zoom * 1.25)
            }
            dockDivider
            cameraButton("arrow.counterclockwise", copy("Restablecer el modelo", "Reset model"), "reset", "r") {
                state.reset()
            }
            if expanded && closeUpActive {
                cameraButton("viewfinder", copy("Volver al cuerpo", "Back to body"), "fullBody", "b") {
                    state.fullBody()
                }
            }
        }
        .padding(.horizontal, 5)
        .padding(.vertical, 3)
        .background(.white.opacity(0.09), in: RoundedRectangle(cornerRadius: 17))
        .overlay {
            RoundedRectangle(cornerRadius: 17).strokeBorder(.white.opacity(0.18))
                .allowsHitTesting(false)
        }
        .disabled(phase != .ready)
    }

    private var dockDivider: some View {
        Rectangle()
            .fill(.white.opacity(0.2))
            .frame(width: 1, height: 20)
            .accessibilityHidden(true)
    }

    private func cameraButton(
        _ icon: String, _ label: String, _ id: String, _ key: KeyEquivalent,
        enabled: Bool = true, action: @escaping () -> Void
    ) -> some View {
        Button(action: action) {
            Image(systemName: icon)
                .font(.system(size: 17, weight: .semibold))
                .foregroundStyle(enabled ? .white : .white.opacity(0.4))
                .frame(width: 44, height: 44)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .disabled(!enabled)
        .keyboardShortcut(key, modifiers: [])
        .accessibilityLabel(label)
        .accessibilityIdentifier("lab.\(id)")
        .help(label)
    }

    private func inspector(columns: Bool, scrolling: Bool = true) -> some View {
        Group {
            if scrolling {
                ScrollView { inspectorContent(columns: columns) }
            } else {
                inspectorContent(columns: columns)
            }
        }
        .background(AtlasPalette.paper, in: RoundedRectangle(cornerRadius: 24))
        .clipShape(RoundedRectangle(cornerRadius: 24))
        .overlay {
            RoundedRectangle(cornerRadius: 24).strokeBorder(AtlasPalette.line)
                .allowsHitTesting(false)
        }
    }

    private func inspectorContent(columns: Bool) -> some View {
        let layout = columns ? AnyLayout(HStackLayout(alignment: .top, spacing: 18)) :
            AnyLayout(VStackLayout(alignment: .leading, spacing: 16))

        return layout {
            layerControls.frame(maxWidth: .infinity, alignment: .leading)
            explorationControls.frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private var layerControls: some View {
        VStack(alignment: .leading, spacing: 8) {
            sectionTitle(copy("Capas del cuerpo", "Body layers"))
            Text(copy("Arrastra para girar. Pellizca para acercar. Toca una parte para elegirla.",
                      "Drag to turn. Pinch to zoom. Tap a part to select it."))
                .font(.subheadline)
                .foregroundStyle(AtlasPalette.muted)
                .fixedSize(horizontal: false, vertical: true)
                .padding(.bottom, 3)
            ForEach(AtlasLayer.allCases) { layer in
                layerButton(layer)
            }
        }
        .disabled(phase != .ready)
    }

    private func sectionTitle(_ title: String) -> some View {
        Text(title)
            .font(.system(.title3, design: .rounded, weight: .heavy))
            .accessibilityAddTraits(.isHeader)
    }

    private func layerButton(_ layer: AtlasLayer) -> some View {
        let active = state.layers.contains(layer)

        return Button {
            state.toggle(layer)
        } label: {
            HStack(spacing: 10) {
                Image(systemName: layer.icon)
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundStyle(layer.indicator)
                    .frame(width: 30, height: 30)
                    .background(layer.indicator.opacity(0.12), in: RoundedRectangle(cornerRadius: 9))
                    .accessibilityHidden(true)
                Text(layer.title(english))
                    .font(.system(.subheadline, design: .rounded, weight: .bold))
                Spacer(minLength: 8)
                Image(systemName: active ? "checkmark.circle.fill" : "circle")
                    .font(.system(size: 17, weight: .semibold))
                    .foregroundStyle(active ? AtlasPalette.teal : AtlasPalette.muted.opacity(0.75))
                    .accessibilityHidden(true)
            }
            .padding(.horizontal, 10)
            .padding(.vertical, 5)
            .frame(minHeight: 44)
            .background(active ? AtlasPalette.paleMint : AtlasPalette.canvas, in: RoundedRectangle(cornerRadius: 12))
            .overlay {
                RoundedRectangle(cornerRadius: 12)
                    .strokeBorder(active ? AtlasPalette.teal.opacity(0.35) : AtlasPalette.line)
                    .allowsHitTesting(false)
            }
        }
        .buttonStyle(.plain)
        .accessibilityValue(active ? copy("Activada", "On") : copy("Desactivada", "Off"))
        .accessibilityAddTraits(active ? .isSelected : [])
        .accessibilityIdentifier("lab.layer.\(layer.rawValue)")
    }

    private var explorationControls: some View {
        VStack(alignment: .leading, spacing: 12) {
            VStack(alignment: .leading, spacing: 8) {
                sectionTitle(copy("Partes visibles", "Visible parts"))
                Button {
                    sheet = .parts
                } label: {
                    HStack(spacing: 8) {
                        Image(systemName: "list.bullet")
                            .foregroundStyle(AtlasPalette.teal)
                        Text(copy("Elegir por nombre", "Choose by name"))
                        Spacer(minLength: 8)
                        Image(systemName: "chevron.right")
                            .font(.system(size: 11, weight: .bold))
                    }
                    .font(.system(.subheadline, design: .rounded, weight: .bold))
                    .padding(.horizontal, 12)
                    .padding(.vertical, 6)
                    .frame(minHeight: 44)
                    .background(AtlasPalette.canvas, in: RoundedRectangle(cornerRadius: 12))
                }
                .buttonStyle(.plain)
                .disabled(phase != .ready || visibleParts.isEmpty)
                .accessibilityIdentifier("lab.parts")
            }

            if state.heartStep != 0 {
                heartCard
                    .disabled(phase != .ready)
            }

            if let part = state.selected {
                selectionCard(part)
            }

            if state.heartStep == 0 && closeUpActive {
                actionButton(copy("Volver al cuerpo", "Back to body"), icon: "arrow.uturn.backward", id: "fullBody") {
                    state.fullBody()
                }
            }

            if state.heartStep == 0 {
                heartCard
                    .disabled(phase != .ready)
            }

            Text(copy("Modelo adulto parcial. Incluye vías respiratorias. Los pulmones no aparecen.",
                      "Partial adult model. The airways are shown. The lungs are missing."))
                .font(.footnote)
                .foregroundStyle(AtlasPalette.muted)
                .fixedSize(horizontal: false, vertical: true)
        }
    }

    private var visibleParts: [AtlasPart] {
        state.parts.filter { state.isVisible($0.id) }
    }

    private var closeUpActive: Bool {
        state.isolated || state.focusID != nil
    }

    private func selectionCard(_ part: AtlasPart) -> some View {
        VStack(alignment: .leading, spacing: 7) {
            Text(part.layer.title(english))
                .font(.caption.weight(.semibold))
                .foregroundStyle(AtlasPalette.teal)
            Text(part.title(english))
                .font(.system(.headline, design: .rounded, weight: .heavy))
                .accessibilityIdentifier("lab.selection")

            ViewThatFits(in: .horizontal) {
                HStack(spacing: 6) { selectionActions(part) }
                VStack(alignment: .leading, spacing: 6) { selectionActions(part) }
            }
        }
        .padding(10)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(AtlasPalette.paleMint, in: RoundedRectangle(cornerRadius: 13))
    }

    @ViewBuilder
    private func selectionActions(_ part: AtlasPart) -> some View {
        actionButton(copy("Acercar", "Close-up"), icon: "plus.magnifyingglass", id: "focus") {
            state.focus(part.id)
        }
        actionButton(state.isolated ? copy("Mostrar capas", "Show layers") : copy("Aislar", "Isolate"),
                     icon: state.isolated ? "square.stack" : "viewfinder", id: "isolate") {
            state.toggleIsolation()
        }
    }

    private var heartCard: some View {
        VStack(alignment: .leading, spacing: 7) {
            HStack(spacing: 7) {
                Image(systemName: "heart.fill")
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(AtlasPalette.teal)
                    .accessibilityHidden(true)
                Text(copy("¿Dónde está el corazón?", "Where is the heart?"))
                    .font(.system(.subheadline, design: .rounded, weight: .heavy))
                    .accessibilityAddTraits(.isHeader)
            }
            Text(heartNote)
                .font(.footnote)
                .foregroundStyle(AtlasPalette.muted)
                .fixedSize(horizontal: false, vertical: true)
            Button {
                state.advanceHeart()
            } label: {
                Text(heartAction)
                    .font(.system(.subheadline, design: .rounded, weight: .heavy))
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 9)
                    .padding(.vertical, 5)
                    .frame(maxWidth: .infinity, minHeight: 44)
                    .background(AtlasPalette.mint, in: RoundedRectangle(cornerRadius: 11))
            }
            .buttonStyle(.plain)
            .accessibilityIdentifier("lab.heart")

            if state.heartStep != 0 {
                actionButton(copy("Terminar comparación", "End comparison"), icon: "xmark", id: "stopHeart") {
                    state.stopHeart()
                }
            }
        }
        .padding(12)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(AtlasPalette.paleMint, in: RoundedRectangle(cornerRadius: 15))
    }

    private var heartNote: String {
        switch state.heartStep {
        case 1:
            copy("Mira las costillas. ¿Dónde crees que está el corazón?",
                 "Look at the ribs. Where do you think the heart is?")
        case 2:
            copy("El corazón está entre los pulmones, detrás del esternón. Aquí faltan los pulmones. Gira el cuerpo para ver las paredes del corazón.",
                 "The heart sits between the lungs, behind the breastbone. The lungs are missing here. Turn the body to see the walls of the heart.")
        default:
            copy("Observa el pecho antes y después de ocultar el esqueleto.",
                 "Explore the chest before and after hiding the skeleton.")
        }
    }

    private var heartAction: String {
        switch state.heartStep {
        case 1: copy("Mostrar el corazón", "Reveal the heart")
        case 2: copy("Volver a ver las costillas", "Show the ribs again")
        default: copy("Acercar el pecho", "Look at the chest")
        }
    }

    private func actionButton(_ title: String, icon: String, id: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Label(title, systemImage: icon)
                .font(.system(.footnote, design: .rounded, weight: .bold))
                .padding(.horizontal, 8)
                .padding(.vertical, 5)
                .frame(minHeight: 44)
                .background(AtlasPalette.paper, in: RoundedRectangle(cornerRadius: 9))
        }
        .buttonStyle(.plain)
        .accessibilityIdentifier("lab.\(id)")
    }

    private var partsSheet: some View {
        NavigationStack {
            List {
                ForEach(AtlasLayer.allCases) { layer in
                    let parts = visibleParts.filter { $0.layer == layer }
                    if !parts.isEmpty {
                        Section(layer.title(english)) {
                            ForEach(parts) { part in
                                Button {
                                    if state.selectedID != part.id {
                                        state.select(part.id)
                                    }
                                    sheet = nil
                                } label: {
                                    HStack {
                                        Text(part.title(english))
                                            .foregroundStyle(AtlasPalette.ink)
                                        Spacer(minLength: 8)
                                        if state.selectedID == part.id {
                                            Image(systemName: "checkmark")
                                                .accessibilityHidden(true)
                                        }
                                    }
                                    .frame(minHeight: 44)
                                    .contentShape(Rectangle())
                                }
                                .accessibilityAddTraits(state.selectedID == part.id ? .isSelected : [])
                                .accessibilityIdentifier("lab.part.\(part.id)")
                            }
                        }
                    }
                }
            }
            .navigationTitle(copy("Partes visibles", "Visible parts"))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { sheetToolbar }
        }
    }

    private var infoSheet: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    sectionTitle(copy("Qué muestra", "What you can see"))
                    Text(copy(
                        "Este es un modelo parcial de un hombre adulto. Faltan la piel y los pulmones, aunque puedes ver algunas vías respiratorias. El modelo agrupa algunas partes de ambos lados del cuerpo.",
                        "This is a partial model of an adult man. Skin and lungs are missing, though you can see some airways. The model groups some parts from both sides of the body."
                    ))
                    Text(copy(
                        "El corazón aparece como un grupo de paredes. La comparación oculta el esqueleto, que incluye las costillas, el esternón y el cartílago de las costillas.",
                        "The heart appears as a group of walls. The comparison hides the skeleton, which includes the ribs, breastbone, and rib cartilage."
                    ))
                    Text(copy(
                        "El rojo y el azul son claves para distinguir grupos de vasos. El color de la sangre, el oxígeno y la circulación quedan fuera del modelo. El modelo tampoco muestra respiración ni movimiento muscular.",
                        "Red and blue are keys for telling groups of vessels apart. The model omits blood color, oxygen, and blood flow. It also omits breathing and muscle movement."
                    ))
                    Link(copy("Anatomía del corazón · NHLBI", "Heart anatomy · NHLBI"),
                         destination: URL(string: "https://www.nhlbi.nih.gov/health/heart/anatomy")!)
                        .frame(minHeight: 44, alignment: .leading)
                    Link(copy("El corazón detrás del esternón · PubMed", "The heart behind the breastbone · PubMed"),
                         destination: URL(string: "https://pubmed.ncbi.nlm.nih.gov/23380086/")!)
                        .frame(minHeight: 44, alignment: .leading)
                    Divider()
                    sectionTitle(copy("Teclado", "Keyboard"))
                    Text(copy(
                        "Usa ← y → para girar, + y − para acercar o alejar y R para restablecer el modelo. Pulsa F para ampliar la vista y Esc para volver.",
                        "Use ← and → to turn, + and − to zoom, and R to reset the model. Press F for full screen and Esc to return."
                    ))
                    if onExit != nil {
                        Text(copy("Desde el atlas, pulsa Esc o ⌘[ para volver a la entrada.",
                                  "From the atlas, press Esc or ⌘[ to return to the entrance."))
                    }
                    Divider()
                    sectionTitle(copy("Créditos", "Credits"))
                    Text("BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International")
                    Text(copy(
                        "Whymu agrupó y simplificó las piezas, unió vértices coincidentes, convirtió milímetros en metros, recalculó las normales de las superficies y aplicó colores ilustrativos.",
                        "Whymu grouped and simplified the pieces, joined matching vertices, converted millimeters to meters, recalculated surface normals, and applied illustrative colors."
                    ))
                    Link(copy("Fuente y condiciones de BodyParts3D", "BodyParts3D source and terms"),
                         destination: URL(string: "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html")!)
                        .frame(minHeight: 44, alignment: .leading)
                    Link(copy("Licencia CC BY 4.0", "CC BY 4.0 license"),
                         destination: URL(string: "https://creativecommons.org/licenses/by/4.0/")!)
                        .frame(minHeight: 44, alignment: .leading)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(24)
            }
            .navigationTitle(copy("Sobre el modelo", "About the model"))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { sheetToolbar }
        }
    }

    private var sheetToolbar: some ToolbarContent {
        ToolbarItem(placement: .confirmationAction) {
            Button(copy("Listo", "Done")) { sheet = nil }
                .keyboardShortcut(.cancelAction)
                .accessibilityIdentifier("lab.done")
        }
    }
}

private struct AtlasHeaderControl: ViewModifier {
    let inMuseum: Bool

    func body(content: Content) -> some View {
        let shape = RoundedRectangle(cornerRadius: inMuseum ? 22 : 13)

        content
            .padding(.horizontal, 4)
            .frame(minWidth: 44, minHeight: 44)
            .background(AtlasPalette.paper, in: shape)
            .overlay {
                shape.strokeBorder(inMuseum ? AtlasPalette.sand : AtlasPalette.line)
                    .allowsHitTesting(false)
            }
            .contentShape(shape)
    }
}

private extension AtlasLayer {
    var icon: String {
        switch self {
        case .bones: "figure.stand"
        case .muscles: "figure.strengthtraining.traditional"
        case .organs: "heart"
        case .vessels: "waveform.path"
        }
    }

    var indicator: Color {
        switch self {
        case .bones: Color(red: 0.5, green: 0.34, blue: 0.16)
        case .muscles: Color(red: 0.68, green: 0.28, blue: 0.26)
        case .organs: AtlasPalette.teal
        case .vessels: Color(red: 0.26, green: 0.37, blue: 0.63)
        }
    }
}
