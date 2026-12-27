import SwiftUI

struct TimeControls: View {
    let clock: SimulationClock
    let english: Bool
    let fine: Bool
    let compact: Bool
    let pickDate: () -> Void
    let reset: () -> Void

    private func speed(_ rate: Double) -> String {
        let labels =
            english
            ? ["1×", "1 min/s", "1 h/s", "1 day/s", "1 wk/s", "30 d/s", "1 yr/s"]
            : ["1×", "1 min/s", "1 h/s", "1 día/s", "1 sem/s", "30 d/s", "1 año/s"]
        let index = SimulationClock.rates.firstIndex(of: abs(rate)) ?? 0
        return (rate < 0 ? "−" : "") + labels[index]
    }

    var body: some View {
        let layout = compact ? AnyLayout(VStackLayout(spacing: 0)) : AnyLayout(HStackLayout(spacing: 6))
        layout {
            HStack(spacing: 8) {
                Button(action: reset) {
                    HStack(spacing: 5) {
                        if clock.live { Circle().frame(width: 7, height: 7) }
                        Text(clock.live ? (english ? "Live" : "En vivo") : (english ? "Now" : "Ahora"))
                    }.foregroundStyle(OrbitStyle.aqua).font(.subheadline.bold()).padding(.horizontal, 10)
                        .frame(minHeight: 44).contentShape(Rectangle())
                }.accessibilityIdentifier("clock.now")
                Button(action: pickDate) {
                    TimelineView(
                        .animation(
                            minimumInterval: abs(clock.rate) > 1 ? 1.0 / 30.0 : 0.25, paused: !clock.playing)
                    ) { context in
                        let date = clock.instant(at: context.date)
                        HStack(spacing: 6) {
                            Image(systemName: "calendar").foregroundStyle(OrbitStyle.purple)
                            Text(date, format: .dateTime.day().month(.abbreviated).year())
                            Text(date, format: .dateTime.hour().minute().second()).foregroundStyle(
                                OrbitStyle.gold)
                        }.font(.subheadline.bold()).monospacedDigit().minimumScaleFactor(0.75)
                            .onChange(of: clock.reachedLimit(date), initial: true) { _, reached in
                                if reached { clock.stopAtLimit(date) }
                            }
                    }.frame(minHeight: 44).contentShape(Rectangle())
                }.accessibilityIdentifier("clock.date")
            }
            HStack(spacing: 5) {
                RoundKey(symbol: "backward.fill", label: english ? "Rewind" : "Retroceder") {
                    clock.step(-1, fine: fine)
                }
                Button {
                    clock.toggle()
                } label: {
                    Image(systemName: clock.playing ? "pause.fill" : "play.fill")
                        .frame(width: 44, height: 44).background(OrbitStyle.violet, in: Circle())
                }.keyboardShortcut(.space, modifiers: []).accessibilityLabel(
                    english ? (clock.playing ? "Pause" : "Play") : (clock.playing ? "Pausar" : "Reproducir")
                )
                .accessibilityIdentifier("clock.pause")
                RoundKey(symbol: "forward.fill", label: english ? "Fast forward" : "Avanzar") {
                    clock.step(1, fine: fine)
                }
                Menu {
                    ForEach(SimulationClock.rates, id: \.self) { rate in
                        Button(speed(rate)) { clock.setRate(clock.rate < 0 ? -rate : rate) }
                    }
                } label: {
                    HStack(spacing: 4) {
                        Text(speed(clock.rate)).font(.subheadline.bold())
                        Image(systemName: "chevron.down").font(.caption.bold())
                    }.frame(minWidth: 62, minHeight: 44)
                }.accessibilityLabel(english ? "Time speed" : "Velocidad del tiempo")
            }
        }
        .lineLimit(1).buttonStyle(.plain).padding(.horizontal, 10).padding(.vertical, 5).orbitPanel(radius: 28)
    }
}

struct DatePickerSheet: View {
    @State var date: Date
    let english: Bool
    let go: (Date) -> Void
    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 20) {
                    DatePicker(
                        english ? "Local date and time" : "Fecha y hora local", selection: $date,
                        in: SimulationClock.limits
                    ).datePickerStyle(.graphical)
                    Stepper(
                        value: Binding(
                            get: { Calendar.current.component(.year, from: date) },
                            set: { year in
                                let calendar = Calendar.current
                                date =
                                    calendar.date(
                                        byAdding: .year, value: year - calendar.component(.year, from: date),
                                        to: date) ?? date
                            }), in: 1900...2100
                    ) {
                        Text(date, format: .dateTime.year()).font(.title2.bold())
                    }
                    Button {
                        go(date)
                    } label: {
                        Label(
                            english ? "Go to this date" : "Viajar a esta fecha",
                            systemImage: "clock.arrow.circlepath"
                        )
                        .frame(maxWidth: .infinity).padding(.vertical, 6)
                    }.buttonStyle(.borderedProminent).tint(OrbitStyle.violet)
                }.padding()
            }
            .navigationTitle(english ? "Time machine" : "Máquina del tiempo")
            .toolbar { CloseSheet(english: english) }
        }.orbitSheet()
    }
}
