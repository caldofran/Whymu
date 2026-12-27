# Working on Órbita

Órbita is a bilingual solar system explorer for children aged 7 to 10. Design for touch on iPad first. Keep mouse, trackpad and keyboard controls working too.

## Before editing

1. Run `git status -sb` and review any local changes. Edit the source files. Vite regenerates `dist/` on each build.
2. Follow the [README](README.md#getting-started) to install the project, start the app or test on a physical iPad. The app uses TypeScript, Vite and Three.js and runs in the browser without a backend or API keys.
3. Read the section of the technical guide that covers your change.

| If you are changing… | Read |
| --- | --- |
| Navigation, the clock, gestures, language or accessibility | [Interface and state](docs/technical-guide.md#interface-and-state) |
| Questions, hints, medals or adventures | [Missions](docs/technical-guide.md#missions) |
| Fact cards, celestial bodies, orbits, textures or the camera | [Celestial bodies and the 3D scene](docs/technical-guide.md#celestial-bodies-and-the-3d-scene) |
| Eclipses, alignments, diagrams or station history | [Events](docs/technical-guide.md#events) |
| ISS tracking, the station model or data providers | [Space station](docs/technical-guide.md#space-station) |
| Tests, static assets or deployment | [Testing and deployment](docs/technical-guide.md#testing-and-deployment) |

## While working

- Use short sentences and concrete examples. Keep text, controls and accessible labels equivalent in Spanish and English. Use stable IDs for application logic.
- Distinguish calculated positions from visual scales and demonstrations. Cite sources for new scientific facts, dates and third-party assets.
- When splitting work across agents, agree on IDs, types and file ownership first. Arrange an independent review and test the integrated result. Assign `src/main.ts` to one contributor at a time because many features share it.

## Before handing off

Run `npm test` and `npm run build` for code or educational content changes. For visual or interaction changes, also run the [browser tests](docs/technical-guide.md#testing-and-deployment). For documentation updates, check links and commands against the current code. Review the diff and report what you verified. Distinguish tests using an iPad browser profile from tests on a physical device.
