import ImageIO
import SwiftUI
import UIKit

enum GameTheme {
    static let night = Color(red: 0.045, green: 0.055, blue: 0.13)
    static let violetNight = Color(red: 0.14, green: 0.09, blue: 0.24)
    static let card = Color(red: 0.13, green: 0.14, blue: 0.26)
    static let soft = Color(red: 0.75, green: 0.78, blue: 0.9)
    static let violet = Color(red: 0.76, green: 0.65, blue: 1)
    static let cyan = Color(red: 0.44, green: 0.92, blue: 0.98)
    static let gold = Color(red: 1, green: 0.83, blue: 0.42)
    static let green = Color(red: 0.53, green: 0.92, blue: 0.71)
    static let coral = Color(red: 1, green: 0.63, blue: 0.66)

    static func columns(_ minimum: CGFloat) -> [GridItem] {
        [GridItem(.adaptive(minimum: minimum), spacing: 12, alignment: .top)]
    }
}

struct GameBackdrop: View {
    var body: some View {
        ZStack {
            LinearGradient(colors: [GameTheme.violetNight, GameTheme.night, GameTheme.night],
                           startPoint: .topTrailing, endPoint: .bottomLeading)
            Canvas { context, size in
                for index in 0..<90 {
                    let x = size.width * Double((index * 37 + 13) % 103) / 103
                    let y = size.height * Double((index * 59 + 5) % 107) / 107
                    let diameter: CGFloat = index.isMultiple(of: 9) ? 2 : 1
                    let star = CGRect(x: x, y: y, width: diameter, height: diameter)
                    context.fill(Path(ellipseIn: star), with: .color(.white.opacity(index.isMultiple(of: 9) ? 0.36 : 0.13)))
                }
            }
        }
        .ignoresSafeArea()
        .accessibilityHidden(true)
    }
}

struct GamePanel: ViewModifier {
    var tint: Color = GameTheme.violet

    func body(content: Content) -> some View {
        content
            .background {
                RoundedRectangle(cornerRadius: 22)
                    .fill(LinearGradient(colors: [tint.opacity(0.13), .clear], startPoint: .topLeading, endPoint: .bottomTrailing))
                    .background(GameTheme.card, in: RoundedRectangle(cornerRadius: 22))
            }
            .overlay {
                RoundedRectangle(cornerRadius: 22).strokeBorder(tint.opacity(0.23))
            }
    }
}

struct GameActionStyle: ButtonStyle {
    var tint: Color = GameTheme.violet
    var prominent = false

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(.body, design: .rounded, weight: .bold))
            .foregroundStyle(prominent ? GameTheme.night : tint)
            .padding(.horizontal, 16)
            .padding(.vertical, 10)
            .frame(minHeight: 48)
            .background(
                prominent ? tint : tint.opacity(0.14),
                in: RoundedRectangle(cornerRadius: 15)
            )
            .overlay {
                RoundedRectangle(cornerRadius: 15).strokeBorder(tint.opacity(0.22))
            }
            .opacity(configuration.isPressed ? 0.78 : 1)
    }
}

struct GamePressStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .opacity(configuration.isPressed ? 0.76 : 1)
    }
}

struct GameHeader: View {
    let title: String
    let english: Bool
    var back: (() -> Void)?
    var switchLanguage: (() -> Void)?
    let dismiss: () -> Void

    var body: some View {
        HStack(spacing: 10) {
            if let back {
                Button(action: back) {
                    Image(systemName: "chevron.left")
                }
                .buttonStyle(GameActionStyle())
                .accessibilityLabel(english ? "Back" : "Atrás")
            }
            Text(title)
                .font(.system(.title2, design: .rounded, weight: .heavy))
                .accessibilityAddTraits(.isHeader)
            Spacer(minLength: 4)
            if let switchLanguage {
                Button(english ? "ES" : "EN", action: switchLanguage)
                    .buttonStyle(GameActionStyle())
                    .accessibilityLabel(english ? "Switch to Spanish" : "Cambiar a inglés")
            }
            Button(english ? "Done" : "Listo", action: dismiss)
                .buttonStyle(GameActionStyle(tint: GameTheme.cyan))
        }
        .padding(.horizontal, 18)
        .padding(.vertical, 10)
        .background(GameTheme.night.opacity(0.96))
    }
}

struct GameGlyph: View {
    let systemName: String
    let tint: Color

    var body: some View {
        Image(systemName: systemName)
            .font(.system(.title3, weight: .bold))
            .symbolRenderingMode(.hierarchical)
            .foregroundStyle(tint)
            .frame(width: 50, height: 50)
            .background(tint.opacity(0.14), in: RoundedRectangle(cornerRadius: 15))
            .accessibilityHidden(true)
    }
}

struct GameHeading: View {
    let title: String
    var tint: Color = .white

    var body: some View {
        Text(title)
            .font(.system(.title2, design: .rounded, weight: .heavy))
            .foregroundStyle(tint)
            .accessibilityAddTraits(.isHeader)
    }
}

struct GameProgress: View {
    let count: Int
    let total: Int
    let tint: Color
    let label: String

    var body: some View {
        ProgressView(value: Double(count), total: Double(max(1, total)))
            .tint(tint)
            .accessibilityLabel(label)
            .accessibilityValue(Text(verbatim: "\(count) / \(total)"))
    }
}

@MainActor
private enum GameThumbnails {
    static let cache = NSCache<NSString, UIImage>()
    static let names = [
        "Mercury": "mercury", "Venus": "venus_atmosphere", "Earth": "earth_daymap",
        "Mars": "mars", "Jupiter": "jupiter", "Saturn": "saturn", "Uranus": "uranus", "Neptune": "neptune",
        "Sun": "sun", "Moon": "moon", "Pluto": "pluto", "Io": "io", "Europa": "europa",
        "Ganymede": "ganymede", "Callisto": "callisto",
    ]

    static func image(_ id: String) -> UIImage? {
        let key = id as NSString
        if let cached = cache.object(forKey: key) { return cached }
        guard let filename = names[id],
              let url = Bundle.main.url(forResource: filename, withExtension: "jpg", subdirectory: "maps"),
              let source = CGImageSourceCreateWithURL(url as CFURL, nil),
              let image = CGImageSourceCreateThumbnailAtIndex(source, 0, [
                kCGImageSourceCreateThumbnailFromImageAlways: true,
                kCGImageSourceThumbnailMaxPixelSize: 512,
              ] as CFDictionary) else { return nil }
        let thumbnail = UIImage(cgImage: image)
        cache.setObject(thumbnail, forKey: key)
        return thumbnail
    }
}

struct GamePlanet: View {
    let id: String
    let size: CGFloat
    var label: String?

    var body: some View {
        Group {
            if let art = GameThumbnails.image(id) {
                Image(uiImage: art)
                    .resizable()
                    .scaledToFill()
                    .frame(width: size, height: size)
                    .clipShape(Circle())
                    .overlay {
                        Circle().fill(
                            LinearGradient(colors: [.clear, .black.opacity(0.6)],
                                           startPoint: .topLeading, endPoint: .bottomTrailing)
                        )
                    }
                    .overlay { Circle().strokeBorder(.white.opacity(0.22)) }
            } else {
                Image(systemName: id == "ISS" ? "satellite.fill" : "circle.dotted")
                    .font(.system(size: size * 0.52))
                    .foregroundStyle(GameTheme.cyan)
                    .frame(width: size, height: size)
                    .background(GameTheme.cyan.opacity(0.12), in: Circle())
            }
        }
        .accessibilityLabel(label ?? "")
        .accessibilityHidden(label == nil)
    }
}
