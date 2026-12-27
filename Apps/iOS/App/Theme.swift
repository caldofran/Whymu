import SwiftUI

enum OrbitStyle {
    static let night = Color(red: 0.045, green: 0.051, blue: 0.125)
    static let panel = Color(red: 0.095, green: 0.104, blue: 0.222)
    static let violet = Color(red: 0.45, green: 0.32, blue: 0.9)
    static let gold = Color(red: 1, green: 0.827, blue: 0.42)
    static let aqua = Color(red: 0.42, green: 0.9, blue: 0.87)
    static let purple = Color(red: 0.78, green: 0.69, blue: 1)
    static let planets = ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"]
    static let moons = ["Moon", "Io", "Europa", "Ganymede", "Callisto"]
    static let objects = ["Sun"] + planets + ["Pluto"] + moons + ["Belt", "ISS"]
}

extension View {
    func orbitPanel(radius: CGFloat = 24) -> some View {
        self.background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: radius))
            .background(OrbitStyle.panel.opacity(0.86), in: RoundedRectangle(cornerRadius: radius))
            .overlay(RoundedRectangle(cornerRadius: radius).stroke(.white.opacity(0.14), lineWidth: 1))
            .shadow(color: .black.opacity(0.23), radius: 10, y: 5)
    }
    func orbitSheet() -> some View {
        self.fontDesign(.rounded).preferredColorScheme(.dark)
            .presentationBackground(OrbitStyle.night)
            .tint(OrbitStyle.purple)
    }
}

struct RoundKey: View {
    let symbol: String
    let label: String
    var tint: Color = .white
    var action: () -> Void
    var body: some View {
        Button(action: action) {
            Image(systemName: symbol).font(.body.bold()).foregroundStyle(tint)
                .frame(minWidth: 44, minHeight: 44).contentShape(Rectangle())
        }.buttonStyle(.plain).accessibilityLabel(label)
    }
}

struct OrbIcon: View {
    let id: String
    var size: CGFloat = 52
    var body: some View {
        let map = id == "Earth" ? "earth_daymap" : (id == "Venus" ? "venus_atmosphere" : id.lowercased())
        Group {
            if let path = Bundle.main.path(forResource: map, ofType: "jpg", inDirectory: "maps"),
                let image = Self.thumbnail(path)
            {
                Image(uiImage: image).resizable().scaledToFill().frame(width: size, height: size)
                    .overlay(
                        RadialGradient(
                            colors: [.white.opacity(0.08), .clear, .black.opacity(0.72)],
                            center: .init(x: 0.36, y: 0.27), startRadius: 0, endRadius: size * 0.72)
                    )
                    .clipShape(Circle())
                    .overlay(Circle().stroke(.white.opacity(0.17)))
                    .shadow(color: id == "Sun" ? .orange : .black, radius: 6)
            } else {
                Image(systemName: id == "ISS" ? "antenna.radiowaves.left.and.right" : "circle.dotted")
                    .font(.system(size: size * 0.68)).foregroundStyle(OrbitStyle.aqua)
            }
        }.frame(width: size, height: size).accessibilityHidden(true)
    }

    private static let cache = NSCache<NSString, UIImage>()
    private static func thumbnail(_ path: String) -> UIImage? {
        if let image = cache.object(forKey: path as NSString) { return image }
        guard let image = UIImage(contentsOfFile: path)?.preparingThumbnail(of: CGSize(width: 300, height: 150))
        else { return nil }
        cache.setObject(image, forKey: path as NSString)
        return image
    }
}

struct CloseSheet: ToolbarContent {
    @Environment(\.dismiss) var dismiss
    let english: Bool
    var body: some ToolbarContent {
        ToolbarItem(placement: .confirmationAction) {
            Button(english ? "Done" : "Listo") { dismiss() }
        }
    }
}

struct ObjectBrowser: View {
    let english: Bool
    let select: (String) -> Void
    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    group(english ? "Sun and planets" : "Sol y planetas", ["Sun"] + OrbitStyle.planets)
                    group(english ? "Moons" : "Lunas", OrbitStyle.moons)
                    group(english ? "Other destinations" : "Otros destinos", ["Pluto", "Belt", "ISS"])
                }.padding()
            }
            .navigationTitle(english ? "Explore" : "Explorar")
            .toolbar { CloseSheet(english: english) }
        }.orbitSheet()
    }

    func group(_ title: String, _ ids: [String]) -> some View {
        VStack(alignment: .leading) {
            Text(title).font(.headline).foregroundStyle(OrbitStyle.aqua)
            LazyVGrid(columns: [.init(.adaptive(minimum: 106))], spacing: 10) {
                ForEach(ids, id: \.self) { id in
                    Button {
                        select(id)
                    } label: {
                        VStack(spacing: 10) {
                            OrbIcon(id: id)
                            Text(Catalog.shared.content(english).info[id]?.name ?? id)
                                .font(.subheadline.bold()).multilineTextAlignment(.center)
                        }
                        .padding(.vertical).frame(maxWidth: .infinity, minHeight: 116)
                        .background(OrbitStyle.panel, in: .rect(cornerRadius: 22))
                    }.buttonStyle(.plain).accessibilityIdentifier("object." + id)
                }
            }
        }
    }
}
