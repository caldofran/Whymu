import ARKit
import AVFoundation
import RealityKit
import SwiftUI

struct TabletopView: View {
    private enum Stage: Equatable {
        case preview, requesting, scanning, ready, placed
    }

    let english: Bool
    @Environment(\.dismiss) private var dismiss
    @Environment(\.scenePhase) private var scenePhase
    @State private var date = Date()
    @State private var stage: Stage = .preview
    @State private var notice: String?
    @State private var command = TabletopCommand()
    @State private var focus: String?
    @State private var resetCount = 0

    private var usesCamera: Bool { [.scanning, .ready, .placed].contains(stage) }

    var body: some View {
        VStack(spacing: 0) {
            header
            Group {
                if usesCamera {
                    TabletopCamera(date: date, command: command, onStatus: updateStatus, onSelect: select)
                } else {
                    SolarScene(date: date, focus: focus, eventKind: nil, english: english, labels: true,
                               paths: true, proportional: false, zoom: 1, resetID: resetCount,
                               onExitFocus: { focus = nil }, onSelect: select)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            controls
        }
        .background(OrbitStyle.night.ignoresSafeArea())
        .fontDesign(.rounded)
        .foregroundStyle(.white)
        .preferredColorScheme(.dark)
        .task(id: stage == .requesting) {
            if stage == .requesting { await enableCamera() }
        }
        .onChange(of: scenePhase) { _, phase in
            if phase == .background && usesCamera { showPreview() }
        }
    }

    private var header: some View {
        HStack {
            VStack(alignment: .leading, spacing: 4) {
                Text(english ? "Tabletop solar system" : "Sistema solar de mesa")
                    .font(.title2.bold())
                    .accessibilityAddTraits(.isHeader)
                Text(usesCamera ? (english ? "Augmented reality" : "Realidad aumentada")
                                : (english ? "3D preview" : "Vista previa en 3D"))
                    .font(.subheadline)
                    .foregroundStyle(OrbitStyle.aqua)
            }
            Spacer(minLength: 8)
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

    private var controls: some View {
        ViewThatFits(in: .horizontal) {
            HStack(spacing: 12) {
                description
                    .fixedSize(horizontal: false, vertical: true)
                    .frame(maxWidth: .infinity, alignment: .leading)
                actions
            }
            VStack(alignment: .leading, spacing: 6) {
                description
                actions
            }
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 8)
    }

    private var description: some View {
        VStack(alignment: .leading, spacing: 3) {
            if let focus, let card = Catalog.shared.content(english).info[focus],
               stage == .placed || stage == .preview {
                HStack(spacing: 8) {
                    OrbIcon(id: focus, size: 32)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(card.name)
                            .font(.headline)
                            .foregroundStyle(OrbitStyle.aqua)
                        Text(card.type)
                            .font(.subheadline)
                    }
                }
            } else {
                Text(instructions)
                    .font(.subheadline)
                    .foregroundStyle(notice == nil ? .white : OrbitStyle.gold)
            }
            Text(english ? "Sizes and distances are adjusted to fit." : "Los tamaños y las distancias se ajustan para que todo quepa.")
                .font(.caption)
                .foregroundStyle(OrbitStyle.purple)
        }
    }

    @ViewBuilder
    private var actions: some View {
        switch stage {
        case .preview, .requesting:
            HStack(spacing: 6) {
                if focus != nil {
                    RoundKey(symbol: "scope", label: english ? "Show solar system" : "Mostrar el sistema solar") {
                        focus = nil
                        resetCount += 1
                    }
                }
                if ARWorldTrackingConfiguration.isSupported {
                    Button { stage = .requesting } label: {
                        key(english ? "Use camera" : "Usar cámara", "camera.fill")
                    }
                    .buttonStyle(.plain)
                    .disabled(stage == .requesting)
                    .accessibilityIdentifier("tabletop.camera")
                }
            }
        case .scanning, .ready:
            HStack(spacing: 6) {
                Button(action: showPreview) {
                    key(english ? "Preview" : "Vista 3D", "cube")
                }
                .buttonStyle(.plain)
                if stage == .ready {
                    Button { command = .init(action: .place) } label: {
                        key(english ? "Place here" : "Colocar aquí", "scope")
                    }
                    .buttonStyle(.plain)
                    .accessibilityIdentifier("tabletop.place")
                }
            }
        case .placed:
            HStack(spacing: 3) {
                RoundKey(symbol: "minus.circle", label: english ? "Make model smaller" : "Reducir el modelo") {
                    command = .init(action: .shrink)
                }
                RoundKey(symbol: "plus.circle", label: english ? "Make model larger" : "Agrandar el modelo") {
                    command = .init(action: .grow)
                }
                RoundKey(symbol: "arrow.counterclockwise", label: english ? "Place again" : "Colocar de nuevo") {
                    focus = nil
                    command = .init(action: .reset)
                }
                Button(action: showPreview) {
                    key(english ? "Preview" : "Vista 3D", "cube")
                }
                .buttonStyle(.plain)
            }
        }
    }

    private var instructions: String {
        if let notice { return notice }
        switch stage {
        case .preview:
            if !ARWorldTrackingConfiguration.isSupported {
                return english ? "Drag to rotate and tap a planet. Camera placement is unavailable on this device."
                               : "Arrastra para girar y toca un planeta. Este dispositivo no puede colocar el modelo con la cámara."
            }
            return english ? "Drag to rotate, or place the model on a table with your camera."
                           : "Arrastra para girar o coloca el modelo en una mesa con la cámara."
        case .requesting:
            return english ? "Checking camera access…" : "Comprobando el acceso a la cámara…"
        case .scanning:
            return english ? "Point at a clear table. Move the device slowly to find the surface."
                           : "Apunta a una mesa despejada. Mueve despacio el dispositivo para detectar la superficie."
        case .ready:
            return english ? "Aim the crosshair at the table, then tap Place here."
                           : "Apunta la cruz a la mesa y pulsa Colocar aquí."
        case .placed:
            return english ? "Tap a planet. Pinch to resize or twist with two fingers to turn the model."
                           : "Toca un planeta. Pellizca para cambiar el tamaño o gira el modelo con dos dedos."
        }
    }

    private func key(_ title: String, _ symbol: String) -> some View {
        Label(title, systemImage: symbol)
            .font(.subheadline.bold())
            .padding(.horizontal, 12)
            .frame(minHeight: 44)
            .background(OrbitStyle.panel, in: .rect(cornerRadius: 12))
    }

    private func enableCamera() async {
        guard ARWorldTrackingConfiguration.isSupported else {
            showPreview()
            return
        }
        let allowed: Bool
        switch AVCaptureDevice.authorizationStatus(for: .video) {
        case .authorized: allowed = true
        case .notDetermined: allowed = await AVCaptureDevice.requestAccess(for: .video)
        default: allowed = false
        }
        guard !Task.isCancelled else { return }
        if allowed {
            focus = nil
            notice = nil
            stage = .scanning
        } else {
            showPreview()
            notice = english ? "Camera access is off. You can explore the 3D model here."
                             : "La cámara está desactivada. Puedes explorar el modelo en 3D aquí."
        }
    }

    private func showPreview() {
        focus = nil
        notice = nil
        stage = .preview
    }

    private func select(_ id: String) {
        focus = id
        AppFeedback.tap()
    }

    private func updateStatus(_ status: TabletopStatus) {
        switch status {
        case .scanning:
            notice = nil
            stage = .scanning
        case .ready:
            notice = nil
            stage = .ready
        case .needsAim:
            notice = english ? "Point the crosshair at the detected surface and try again."
                             : "Apunta la cruz a la superficie detectada y prueba otra vez."
        case .placed:
            notice = nil
            stage = .placed
            AppFeedback.success()
        case .failed:
            showPreview()
            notice = english ? "Camera tracking stopped. You can keep exploring in 3D."
                             : "El seguimiento con la cámara se detuvo. Puedes seguir explorando en 3D."
        }
    }
}
