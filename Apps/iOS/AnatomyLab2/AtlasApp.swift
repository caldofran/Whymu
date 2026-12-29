import SwiftUI

@main
struct AtlasApp: App {
    var body: some Scene {
        WindowGroup {
            AtlasWindow()
                .preferredColorScheme(.light)
        }
    }
}

private struct AtlasWindow: View {
    @AppStorage("anatomyLab2.english") private var english = false
    @State private var state = AtlasState()

    var body: some View {
        AtlasExplorer(english: $english, state: $state)
    }
}
