// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "SpaceStationKit",
    platforms: [.iOS(.v18), .macOS(.v15)],
    products: [.library(name: "SpaceStationKit", targets: ["SpaceStationKit"])],
    targets: [
        .target(name: "CSGP4"),
        .target(name: "SpaceStationKit", dependencies: ["CSGP4"]),
        .testTarget(name: "SpaceStationKitTests", dependencies: ["SpaceStationKit"]),
    ],
    cLanguageStandard: .c99
)
