import SwiftUI

enum ArmPalette {
    static let ink = Color(red: 0.08, green: 0.16, blue: 0.32)
    static let paper = Color(red: 1, green: 0.955, blue: 0.88)
    static let blue = Color(red: 0.10, green: 0.25, blue: 0.68)
    static let stage = Color(red: 0.898, green: 0.937, blue: 0.949)
}

struct ArmExplorer<Header: View, Learning: View>: View {
    let english: Bool
    @Binding var state: ArmState
    let playbackOwner: UUID?
    let observation: String?
    @ViewBuilder let header: () -> Header
    @ViewBuilder let learning: () -> Learning
    @State private var meshes: [ArmMesh] = []
    @State private var failed = false
    @State private var credits = false
    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.accessibilityReduceMotion) private var systemReduceMotion
    @Environment(\.scenePhase) private var phase

    private var reduceMotion: Bool {
        #if DEBUG
        systemReduceMotion || ProcessInfo.processInfo.arguments.contains("-ArmReduceMotion")
        #else
        systemReduceMotion
        #endif
    }

    private func t(_ es: String, _ en: String) -> String { english ? en : es }

    var body: some View {
        GeometryReader { geo in
            let wide = geo.size.width > geo.size.height && geo.size.width >= 640
            let short = geo.size.height < 550 || typeSize.isAccessibilitySize
            let compact = geo.size.width < 600
            let margin: CGFloat = compact || geo.size.height < 500 ? 14 : 32
            VStack(spacing: compact ? 10 : 18) {
                HStack(spacing: 10) {
                    header()
                    Spacer(minLength: 0)
                    Button { state.pause(); credits = true } label: {
                        Image(systemName: "info.circle").font(.title2).frame(width: 44, height: 44)
                    }
                    .accessibilityLabel(t("Origen del modelo", "Model credits"))
                    .accessibilityIdentifier("credits")
                }
                if wide {
                    HStack(spacing: margin) {
                        ScrollView {
                            VStack(alignment: .leading, spacing: 14) {
                                introduction
                                if short { controls }
                                learning()
                                layers
                                parts
                                scope
                            }
                        }
                        .frame(width: min(390, geo.size.width * 0.36))
                        VStack(spacing: 10) {
                            stage
                            if !short { controls }
                        }
                    }
                } else {
                    stage.frame(height: max(175, geo.size.height * (compact ? 0.37 : 0.42)))
                    if !short { controls }
                    ScrollView {
                        let layout = compact || typeSize.isAccessibilitySize
                            ? AnyLayout(VStackLayout(alignment: .leading, spacing: 14))
                            : AnyLayout(HStackLayout(alignment: .top, spacing: 28))
                        layout {
                            VStack(alignment: .leading, spacing: 16) {
                                introduction
                                if short { controls }
                                learning()
                                layers
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            VStack(alignment: .leading, spacing: 12) {
                                parts
                                scope
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                        }
                    }
                }
            }
            .padding(.horizontal, margin)
            .padding(.vertical, geo.size.height < 500 ? 4 : 16)
        }
        .background(ArmPalette.paper.ignoresSafeArea())
        .foregroundStyle(ArmPalette.ink)
        .buttonStyle(.plain)
        .environment(\.locale, Locale(identifier: english ? "en" : "es"))
        .sheet(isPresented: $credits) { creditSheet }
        .onChange(of: phase) { if phase != .active { state.pause() } }
        .onChange(of: reduceMotion) { state.pause() }
        .task(id: state.isPlaying ? playbackOwner?.uuidString ?? "guest" : nil) {
            guard state.isPlaying, !reduceMotion else { return }
            var last = CACurrentMediaTime()
            while state.isPlaying {
                do { try await Task.sleep(for: .milliseconds(33)) }
                catch { return }
                let now = CACurrentMediaTime()
                state.advance(seconds: Float(min(now - last, 0.1)))
                last = now
            }
        }
        .task {
            do { meshes = try ArmMesh.load() }
            catch { failed = true }
        }
    }

    private var introduction: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(t("Brazo derecho", "Right arm"))
                .font(.custom("Georgia-Bold", size: 36, relativeTo: .largeTitle))
            Text(t("Arrastra el antebrazo para doblar el codo. Arrastra el fondo para girar. Toca una parte para destacarla.",
                   "Drag the forearm to bend the elbow. Drag the background to turn. Tap a part to highlight it."))
                .font(.body.weight(.medium))
        }
    }

    private var layers: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(t("Capas", "Layers")).font(.title3.bold())
            ForEach(ArmLayer.allCases, id: \.self) { layer in
                let visible = state.layers.contains(layer)
                let covered = layer != .skin && state.layers.contains(.skin)
                Button { state.toggle(layer) } label: {
                    HStack {
                        Image(systemName: visible && !covered ? "eye.fill" : "eye.slash")
                            .frame(width: 28)
                        Text(layer.title(english))
                        Spacer()
                        if visible && !covered { Image(systemName: "checkmark") }
                    }
                    .font(.headline)
                    .padding(.horizontal, 14)
                    .frame(maxWidth: .infinity, minHeight: 48)
                    .foregroundStyle(visible && !covered ? Color.white : ArmPalette.ink)
                    .background(visible && !covered ? ArmPalette.blue : Color.white.opacity(0.7),
                                in: RoundedRectangle(cornerRadius: 14))
                }
                .disabled(covered)
                .accessibilityIdentifier("layer." + layer.rawValue)
                .accessibilityLabel(layer.title(english))
                .accessibilityValue(covered ? t("Cubierta", "Covered") :
                    visible ? t("Visible", "Visible") : t("Oculta", "Hidden"))
            }
            if state.layers.contains(.skin) {
                Text(t("Oculta la superficie para ver el interior.",
                       "Hide the surface to see inside.")).font(.callout.bold())
            }
        }
    }

    private var parts: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(t("Partes visibles", "Visible parts")).font(.title3.bold()).padding(.bottom, 6)
            if let observation {
                Text(observation)
                    .font(.callout)
                    .padding(.bottom, 6)
                    .accessibilityIdentifier("anatomy.observation")
            }
            ForEach(ArmPart.allCases.filter(state.isVisible), id: \.self) { part in
                let selected = state.selected == part
                Button { state.select(part) } label: {
                    HStack(spacing: 12) {
                        Circle().fill(swatch(part)).frame(width: 16, height: 16)
                            .overlay(Circle().stroke(.black.opacity(0.18)))
                        Text(part.title(english)).font(.headline)
                        Spacer()
                        if selected { Image(systemName: "checkmark.circle.fill") }
                    }
                    .padding(.horizontal, 10)
                    .frame(maxWidth: .infinity, minHeight: 46)
                    .background(selected ? Color.yellow.opacity(0.44) : .clear,
                                in: RoundedRectangle(cornerRadius: 12))
                    .contentShape(Rectangle())
                }
                .accessibilityIdentifier("part." + part.rawValue)
                .accessibilityAddTraits(selected ? .isSelected : [])
                Divider()
            }
        }
    }

    private func swatch(_ part: ArmPart) -> Color {
        switch part {
        case .skin: Color(red: 0.92, green: 0.68, blue: 0.52)
        case .humerus: Color(red: 1, green: 0.85, blue: 0.62)
        case .radius: Color(red: 0.87, green: 0.65, blue: 0.36)
        case .ulna: Color(red: 1, green: 0.93, blue: 0.76)
        case .biceps: Color(red: 0.86, green: 0.29, blue: 0.16)
        case .triceps: Color(red: 0.62, green: 0.19, blue: 0.29)
        }
    }

    private var scope: some View {
        Text(t("Demostración con un eje fijo. La cubierta, los colores y los cambios de forma son aproximados. Faltan músculos y la mano.",
               "Fixed-axis demonstration. The surface, colours and shape changes are approximate. Some muscles and the hand are missing."))
            .font(.footnote.weight(.medium))
            .foregroundStyle(ArmPalette.ink.opacity(0.82))
    }

    private var controls: some View {
        MotionControls(state: $state, english: english, reduced: reduceMotion)
    }

    private var stage: some View {
        ZStack {
            ArmPalette.stage
            if failed {
                Text(t("No se pudo cargar el brazo en 3D.", "The 3D arm could not be loaded."))
            } else if meshes.isEmpty {
                ProgressView()
            } else {
                ArmScene(meshes: meshes, state: $state, onFailure: { failed = true })
                    .accessibilityElement(children: .ignore)
                    .accessibilityIdentifier("scene")
                    .accessibilityLabel(t("Modelo del brazo derecho", "Right arm model"))
                    .accessibilityValue(observation ?? "")
                    .padding(.bottom, 56)
                if state.layers.isEmpty {
                    Text(t("Activa una capa para ver el brazo.", "Turn on a layer to see the arm."))
                        .font(.headline).multilineTextAlignment(.center).padding()
                }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .overlay(alignment: .topTrailing) {
            Button { state = ArmState() } label: {
                Image(systemName: "arrow.counterclockwise").font(.headline)
                    .frame(width: 46, height: 46).background(.white.opacity(0.9), in: Circle())
            }
            .accessibilityIdentifier("reset")
            .accessibilityLabel(t("Restablecer", "Reset"))
            .keyboardShortcut("r", modifiers: [])
            .padding(12)
        }
        .overlay(alignment: .topLeading) {
            if let selected = state.selected {
                Text(selected.title(english)).font(.headline)
                    .padding(.horizontal, 14).padding(.vertical, 10)
                    .background(.yellow, in: Capsule())
                    .accessibilityIdentifier("selection").padding(14).padding(.trailing, 62)
            }
        }
        .overlay(alignment: .bottom) {
            HStack(spacing: 2) {
                tool("arrow.uturn.left", t("Girar a la izquierda", "Turn left"), "left", .leftArrow) { state.yaw -= 0.32 }
                tool("arrow.uturn.right", t("Girar a la derecha", "Turn right"), "right", .rightArrow) { state.yaw += 0.32 }
                tool("arrow.up", t("Inclinar hacia arriba", "Tilt up"), "up", .upArrow) { state.pitch += 0.2 }
                tool("arrow.down", t("Inclinar hacia abajo", "Tilt down"), "down", .downArrow) { state.pitch -= 0.2 }
                Divider().frame(height: 22).padding(.horizontal, 5)
                tool("minus.magnifyingglass", t("Alejar", "Zoom out"), "out", "-") { state.zoom /= 1.25 }
                    .disabled(state.zoom <= ArmState.zoomRange.lowerBound)
                tool("plus.magnifyingglass", t("Acercar", "Zoom in"), "in", "+") { state.zoom *= 1.25 }
                    .disabled(state.zoom >= ArmState.zoomRange.upperBound)
            }
            .background(.white.opacity(0.94), in: Capsule()).padding(.bottom, 10)
        }
        .clipShape(RoundedRectangle(cornerRadius: 26))
    }

    private func tool(_ symbol: String, _ label: String, _ id: String, _ key: KeyEquivalent,
                      action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: symbol).font(.headline).frame(width: 44, height: 46)
                .contentShape(Rectangle())
        }
        .accessibilityLabel(label)
        .accessibilityIdentifier("view." + id)
        .keyboardShortcut(key, modifiers: [])
    }

    private var creditSheet: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    scope
                    Text(t("Los grados indican cuánto ha girado el modelo desde el inicio. El radio y el cúbito giran juntos. Aquí no se muestra el giro de la palma ni se mide la fuerza. Pendiente de revisión por un especialista.",
                           "Degrees show how far the model has turned from the start. The radius and ulna move together. Palm rotation and force are left out. Awaiting specialist review."))
                    Text("BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International")
                    Text(t("Whymu ha seleccionado ocho mallas, unido vértices, retirado fragmentos y adaptado ejes, escala y colores. La cubierta es una aproximación creada para este estudio.",
                           "Whymu selected eight meshes, merged vertices, removed fragments and adapted axes, scale and colours. The outer shell is an approximation made for this study."))
                    VStack(alignment: .leading, spacing: 6) {
                        Text("BodyParts3D 4.0 · IS-A").font(.headline)
                        Text(verbatim: "https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/")
                        Text("CC BY 4.0").font(.headline)
                        Text(verbatim: "https://creativecommons.org/licenses/by/4.0/")
                    }
                    .textSelection(.enabled)
                }
                .padding()
            }
            .navigationTitle(t("Origen del modelo", "Model credits"))
            .toolbar {
                Button(t("Cerrar", "Close")) { credits = false }
            }
        }
        .preferredColorScheme(.light)
    }
}
