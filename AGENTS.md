# Working on Whymu

Whymu is a bilingual science museum for children, starting with ages 7 to 10. Órbita is the solar system experience available today. See the [vision](docs/product/vision.md) and [roadmap](docs/product/roadmap.md) for planned rooms. Design for touch on iPad first. Keep mouse, trackpad and keyboard controls working too.

## Before editing

1. Run `git status -sb` and review any local changes. Edit the source files. Vite regenerates `dist/` on each build.
2. Follow the [README](README.md#getting-started) for the TypeScript, Vite and Three.js web app. Follow the [native guide](docs/native.md) for SwiftUI, RealityKit, SwiftData, system integrations and device testing. Neither client requires a backend or API keys.
3. Read the section of the technical guide that covers your change.

| If you are changing… | Read |
| --- | --- |
| Laboratorio UI, navigation or guided learning | [Design guide](docs/design/README.md), [screen inventory](docs/design/generated/screens.json), [components](docs/design/system.md) and [learning flow](docs/design/learning.md). Follow `replacedBy` for superseded screens. |
| iOS or iPadOS, packages, the widget or shared resources | [Native app](docs/native.md) |
| Navigation, the clock, gestures, language or accessibility | [Interface and state](docs/technical-guide.md#interface-and-state) |
| Questions, hints, medals or adventures | [Missions](docs/technical-guide.md#missions) |
| Fact cards, celestial bodies, orbits, textures or the camera | [Celestial bodies and the 3D scene](docs/technical-guide.md#celestial-bodies-and-the-3d-scene) |
| Eclipses, alignments, diagrams or station history | [Events](docs/technical-guide.md#events) |
| ISS tracking, the station model or data providers | [Space station](docs/technical-guide.md#space-station) |
| Tests, static assets or deployment | [Testing and deployment](docs/technical-guide.md#testing-and-deployment) |

## While working

- Use short sentences and concrete examples. Keep text, controls and accessible labels equivalent in Spanish and English. Use stable IDs for application logic.
- For the Laboratorio redesign, cite the screen IDs in the change summary and use [semantic tokens](docs/design/tokens.json). Screen IDs and design fixtures stay out of production content and saved profiles. After changing design sources, follow the [design checks](docs/design/README.md#mantenimiento).
- Edit educational data in the web sources, then run `npm run native:catalog` and commit the shared output. Regenerate the Xcode project with `npm run native:prepare` when adding files. Run the [native checks](docs/native.md#verification) for Apple or shared changes.
- Distinguish calculated positions from visual scales and demonstrations. Cite sources for new scientific facts, dates and third-party assets.
- When splitting work across agents, agree on IDs, types and file ownership first. Arrange an independent review and test the integrated result. Assign `src/main.ts` to one contributor at a time because many features share it.

## Before handing off

Run `npm test` and `npm run build` for code or educational content changes. For visual or interaction changes, also run the [browser tests](docs/technical-guide.md#testing-and-deployment). For documentation updates, check links and commands against the current code. Review the diff and report what you verified. Distinguish tests using an iPad browser profile from tests on a physical device.
