import SwiftUI
import UserNotifications

struct EventBrowser: View {
    let english: Bool
    var stationOnly: Bool
    let choose: (SpaceEvent) -> Void
    @State private var alerts: Set<String> = []
    @State private var failed = false
    private var data: Education { Catalog.shared.content(english) }

    var body: some View {
        NavigationStack {
            List {
                if !stationOnly {
                    Section {
                        ForEach(data.events) { event in row(event) }
                    } header: {
                        Text(english ? "The sky through time" : "El cielo a través del tiempo")
                    } footer: {
                        Text(
                            english
                                ? "Local times. Tap the bell for a reminder one hour before an eclipse. Visibility depends on where you are. Never look directly at the Sun."
                                : "Hora local. Toca la campana para recibir un aviso una hora antes del eclipse. La visibilidad depende de dónde estés. Nunca mires directamente al Sol."
                        )
                    }
                }
                Section(english ? "ISS history" : "Historia de la ISS") {
                    ForEach(data.milestones) { event in row(event) }
                }
            }
            .navigationTitle(
                stationOnly
                    ? (english ? "ISS history" : "Historia de la ISS") : (english ? "Events" : "Eventos")
            )
            .scrollContentBackground(.hidden)
            .toolbar { CloseSheet(english: english) }
            .task {
                let pending = await UNUserNotificationCenter.current().pendingNotificationRequests()
                alerts = Set(pending.map(\.identifier))
            }
            .alert(english ? "Couldn’t set reminder" : "No se pudo crear el aviso", isPresented: $failed) {
                Button("OK") {}
            } message: {
                Text(
                    english
                        ? "Check notification permissions in Settings."
                        : "Revisa los permisos de notificaciones en Ajustes.")
            }
        }.orbitSheet()
    }

    private func row(_ event: SpaceEvent) -> some View {
        HStack {
            Button {
                choose(event)
            } label: {
                HStack(spacing: 12) {
                    Image(
                        systemName: event.kind == nil
                            ? "antenna.radiowaves.left.and.right"
                            : event.kind == "lunar"
                                ? "moon.fill" : event.kind == "solar" ? "sun.max.fill" : "sparkles"
                    )
                    .foregroundStyle(event.kind == "solar" ? OrbitStyle.gold : OrbitStyle.aqua)
                    .frame(width: 32)
                    VStack(alignment: .leading, spacing: 5) {
                        Text(event.name).font(.headline)
                        Text(event.date, format: .dateTime.day().month().year().hour().minute())
                            .font(.subheadline).foregroundStyle(.secondary)
                    }
                    Spacer()
                }.contentShape(Rectangle()).padding(.vertical, 6)
            }.buttonStyle(.plain)
                .accessibilityIdentifier("event.\(Int(event.time))")
            if ["solar", "lunar"].contains(event.kind ?? ""), event.date.timeIntervalSinceNow > 3600 {
                let key = "eclipse.\(Int(event.time))"
                let scheduled = alerts.contains(key)
                RoundKey(
                    symbol: scheduled ? "bell.fill" : "bell",
                    label: scheduled
                        ? (english ? "Cancel reminder" : "Cancelar aviso")
                        : (english ? "Remind me" : "Avisarme"), tint: OrbitStyle.gold
                ) {
                    Task { await toggle(event, key: key) }
                }
            }
        }.listRowBackground(OrbitStyle.panel)
    }

    private func toggle(_ event: SpaceEvent, key: String) async {
        let center = UNUserNotificationCenter.current()
        if alerts.contains(key) {
            center.removePendingNotificationRequests(withIdentifiers: [key])
            alerts.remove(key)
            return
        }
        do {
            guard try await center.requestAuthorization(options: [.alert, .sound]) else {
                failed = true
                return
            }
            let content = UNMutableNotificationContent()
            content.title = event.name
            content.body =
                english
                ? "One hour to the peak. Explore the eclipse in Órbita!"
                : "Falta una hora para el máximo. ¡Explora el eclipse en Órbita!"
            content.sound = .default
            let delay = event.date.timeIntervalSinceNow - 3600
            guard delay > 0 else { return }
            let trigger = UNTimeIntervalNotificationTrigger(timeInterval: delay, repeats: false)
            try await center.add(UNNotificationRequest(identifier: key, content: content, trigger: trigger))
            alerts.insert(key)
        } catch { failed = true }
    }
}
