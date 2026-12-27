// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "AstronomyKit",
    platforms: [.iOS(.v18), .macOS(.v15)],
    products: [.library(name: "AstronomyKit", targets: ["AstronomyKit"])],
    targets: [
        .target(name: "CAstronomy"),
        .target(name: "AstronomyKit", dependencies: ["CAstronomy"]),
        .testTarget(
            name: "AstronomyKitTests",
            dependencies: ["AstronomyKit"],
            resources: [.copy("Fixtures/web-astronomy.json")]
        ),
    ],
    cLanguageStandard: .c99
)
