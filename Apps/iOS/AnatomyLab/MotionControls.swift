import SwiftUI

struct MotionControls: View {
    @Binding var state: ArmState
    let english: Bool
    let reduced: Bool
    @Environment(\.dynamicTypeSize) private var typeSize

    private func t(_ es: String, _ en: String) -> String { english ? en : es }

    private var degrees: String { "\(Int(state.flexion.rounded()))°" }

    var body: some View {
        VStack(spacing: 6) {
            HStack {
                Text(t("Giro desde el inicio", "Rotation from start")).font(.headline)
                Spacer()
                Text(degrees)
                    .font(.title3.bold().monospacedDigit())
                    .foregroundStyle(ArmPalette.blue)
                    .accessibilityIdentifier("motion.angle")
            }
            HStack(spacing: 10) {
                step(-10, label: t("Estirar 10 grados", "Straighten by 10 degrees"))
                Slider(value: Binding(get: { state.flexion }, set: { state.setFlexion($0) }),
                       in: ArmState.motionRange, step: 1) {
                    Text(t("Giro desde el inicio", "Rotation from start"))
                } onEditingChanged: { editing in
                    if editing { state.pause() }
                }
                .tint(ArmPalette.blue)
                .accessibilityValue(degrees)
                .accessibilityIdentifier("motion.slider")
                step(10, label: t("Doblar 10 grados", "Bend by 10 degrees"))
            }
            let layout = typeSize.isAccessibilitySize ? AnyLayout(VStackLayout()) : AnyLayout(HStackLayout())
            layout {
                if reduced {
                    Button { state.nextStillPose() } label: {
                        Label(t("Siguiente postura", "Next pose"), systemImage: "forward.frame.fill")
                            .frame(maxWidth: .infinity, minHeight: 44)
                            .contentShape([.interaction, .accessibility], Rectangle())
                    }
                    .accessibilityIdentifier("motion.next")
                    .keyboardShortcut(.space, modifiers: [])
                } else {
                    Button { state.togglePlayback() } label: {
                        Label(state.isPlaying ? t("Pausa", "Pause") : t("Reproducir", "Play"),
                              systemImage: state.isPlaying ? "pause.fill" : "play.fill")
                            .frame(maxWidth: .infinity, minHeight: 44)
                            .contentShape([.interaction, .accessibility], Rectangle())
                    }
                    .accessibilityIdentifier("motion.play")
                    .keyboardShortcut(.space, modifiers: [])
                    .foregroundStyle(.white)
                    .background(ArmPalette.blue, in: RoundedRectangle(cornerRadius: 14))
                    Button { state.slow.toggle() } label: {
                        Label(t("Lento", "Slow"), systemImage: "tortoise.fill")
                            .frame(maxWidth: .infinity, minHeight: 44)
                            .contentShape([.interaction, .accessibility], Rectangle())
                    }
                    .foregroundStyle(state.slow ? Color.white : ArmPalette.ink)
                    .background(state.slow ? ArmPalette.blue : ArmPalette.stage, in: RoundedRectangle(cornerRadius: 14))
                    .accessibilityIdentifier("motion.slow")
                    .accessibilityAddTraits(state.slow ? .isSelected : [])
                }
            }
            .font(.headline)
            .background(reduced ? ArmPalette.stage : Color.clear, in: RoundedRectangle(cornerRadius: 14))
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 10)
        .background(.white.opacity(0.82), in: RoundedRectangle(cornerRadius: 20))
        .disabled(state.layers.isEmpty)
    }

    private func step(_ delta: Float, label: String) -> some View {
        let limit = delta < 0 ? ArmState.motionRange.lowerBound : ArmState.motionRange.upperBound
        return Button {
            state.setFlexion(state.flexion.rounded() + delta)
        } label: {
            Image(systemName: delta < 0 ? "minus" : "plus")
                .font(.headline)
                .frame(width: 44, height: 44)
                .contentShape([.interaction, .accessibility], Rectangle())
                .foregroundStyle(ArmPalette.blue)
                .background(ArmPalette.stage, in: Circle())
        }
        .accessibilityLabel(label)
        .accessibilityIdentifier(delta < 0 ? "motion.less" : "motion.more")
        .keyboardShortcut(delta < 0 ? "[" : "]", modifiers: [])
        .disabled(state.flexion == limit && !state.isPlaying)
    }
}
