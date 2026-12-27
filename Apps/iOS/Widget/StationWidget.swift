import SpaceStationKit
import SwiftUI
import WidgetKit

private struct Snapshot: TimelineEntry {
    let date: Date
    let fix: StationFix?
}

private struct StationProvider: TimelineProvider {
    func placeholder(in context: Context) -> Snapshot { Snapshot(date: .now, fix: nil) }

    func getSnapshot(in context: Context, completion: @escaping @Sendable (Snapshot) -> Void) {
        let now = Date()
        completion(Snapshot(date: now, fix: StationOrbit.bundled.fix(at: now)))
    }

    func getTimeline(in context: Context, completion: @escaping @Sendable (Timeline<Snapshot>) -> Void) {
        Task {
            let orbit = await StationFeed.shared.refresh()
            let now = Date()
            let valid = orbit.fix(at: now)?.demo == false
            let minutes = valid ? 240 : 30
            var entries = stride(from: 0, to: minutes, by: 5).map { offset in
                let date = now.addingTimeInterval(Double(offset) * 60)
                return Snapshot(date: date, fix: orbit.fix(at: date))
            }
            // If WidgetKit delays the next fetch, never leave an old point labelled as current.
            let end = now.addingTimeInterval(Double(minutes) * 60)
            entries.append(Snapshot(date: end, fix: nil))
            completion(Timeline(entries: entries, policy: .after(end)))
        }
    }
}

private struct StationWidgetView: View {
    let entry: Snapshot

    var body: some View {
        VStack(spacing: 5) {
            HStack {
                Label("ISS", systemImage: "antenna.radiowaves.left.and.right")
                    .font(.subheadline.bold()).foregroundStyle(.yellow)
                Spacer()
                Text(entry.date, style: .time).font(.caption.monospacedDigit())
            }
            if let fix = entry.fix, !fix.demo {
                Image("earth_daymap").resizable().aspectRatio(2, contentMode: .fit)
                    .overlay {
                        GeometryReader { geo in
                            Circle().fill(.yellow).stroke(.black, lineWidth: 1).frame(width: 10, height: 10)
                                .position(
                                    x: (180 + fix.longitude) / 360 * geo.size.width,
                                    y: (90 - fix.latitude) / 180 * geo.size.height)
                        }
                    }
                    .clipShape(.rect(cornerRadius: 6))
                Text(String(format: "%.1f° · %.1f°", fix.latitude, fix.longitude))
                    .font(.caption.monospacedDigit()).lineLimit(1).minimumScaleFactor(0.65)
                Text("Estimated position").font(.caption2).foregroundStyle(.mint)
            } else {
                Image(systemName: "globe.americas.fill").font(.title).foregroundStyle(.mint)
                Text("Waiting for fresh orbital data").font(.caption.bold()).multilineTextAlignment(.center)
            }
        }
        .fontDesign(.rounded).foregroundStyle(.white)
        .containerBackground(for: .widget) { Color(red: 0.06, green: 0.06, blue: 0.18) }
        .widgetURL(URL(string: "orbita://iss"))
    }
}

@main
struct StationWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "orbita.station", provider: StationProvider()) { entry in
            StationWidgetView(entry: entry)
        }
        .configurationDisplayName("Where is the ISS?")
        .description("See the estimated position at the displayed time. Tap to follow its orbit.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}
