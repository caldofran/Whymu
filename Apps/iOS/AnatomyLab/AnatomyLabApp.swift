import SwiftUI

@main
struct AnatomyLabApp: App {
    @State private var english = false
    @State private var state = ArmState()

    var body: some Scene {
        WindowGroup {
            ArmExplorer(english: english, state: $state, playbackOwner: nil, observation: nil) {
                Text("Whymu")
                    .font(.system(.title, design: .rounded, weight: .black))
                    .foregroundStyle(ArmPalette.blue)
                Spacer()
                Button { state.pause(); english.toggle() } label: {
                    Text(english ? "ES" : "EN").font(.headline)
                        .frame(minWidth: 56, minHeight: 44)
                        .overlay(RoundedRectangle(cornerRadius: 14).stroke(lineWidth: 2))
                }
                .accessibilityLabel(english ? "Switch to Spanish" : "Cambiar a inglés")
                .accessibilityIdentifier("language")
            } learning: {
                EmptyView()
            }
            .preferredColorScheme(.light)
        }
    }
}
