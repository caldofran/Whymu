# Native Órbita implementation log

The native app started from web revision `d6da114`. See [the build and testing guide](native.md) for the current commands and [the contributor guide](../AGENTS.md) before editing. The repository keeps both clients together so families see the same material on the web and on Apple devices.

## Implementation plan and outcome

1. **Shared educational resources.** Keep the web entry points stable. Export the bilingual catalog from the web sources, render accessible event diagrams and bundle the existing maps and credits. The first export contains 17 cards, 32 questions, 16 astronomical events and three station milestones per language.
2. **Native exploration.** Integrate the Swift packages, SwiftUI, RealityKit and touch controls. The app can show a whole system or focus on a single object, travel from 1900 through 2100 and read the selected fact card aloud.
3. **Learning and observation.** Keep progress in local profiles. Offer six exploration quests in addition to the web adventures. Allow optional iCloud sharing, sky orientation, tabletop AR, eclipse reminders and an ISS widget. Keep a manual sky map and 3D preview available without permissions.
4. **Validation.** Compare native calculations against web fixtures, test the app and widget builds, exercise both screen sizes and check the existing web experience. Independent review covered station tracking, camera fallback, profile merging and the web regression suite.

## Integration decisions

- Edit [project.yml](../Apps/iOS/project.yml) and regenerate with `npm run native:prepare`. The Xcode project and generated property lists are disposable. Keep stable content IDs across the Swift and TypeScript clients.
- [AstronomyKit](../Packages/AstronomyKit) provides parent-relative J2000 ecliptic vectors in AU. The scene applies visual scaling separately. The sky map uses azimuth clockwise from north and altitude in degrees at the current time.
- [SpaceStationKit](../Packages/SpaceStationKit) serves both the app and the widget. Only label a position as an estimate within the element validity window. Use a demonstration outside that window and show the pre-launch state before the first module launched.
- The [app shell](../Apps/iOS/App/OrbitaApp.swift) owns the clock, destination, selected event and presentation. The scene reports selections. The app routes these and event visits to the active player. Keep camera controls inside the renderers.
- The [profile store](../Apps/iOS/App/Games/PlayerStore.swift) persists local progress with SwiftData. An opt-in iCloud key-value store merges progress by explorer ID. Consent belongs to the current account. The widget uses its own orbital cache and links to `orbita://iss`.

## Verification handoff

The web regression suite covers Node, a production build and Chromium and WebKit with iPad browser profiles. The package checks exercise five astronomy tests and eight station tests. The app scheme runs eight unit tests and six UI flows per simulator. Follow [Verification](native.md#verification) to repeat the checks.

Before distributing a signed build, verify [the hardware checklist](native.md#verification) on a physical iPad and iPhone. The simulator cannot establish camera placement quality, compass accuracy, haptics, two-device cloud synchronization or system delivery schedules. The repository contains no team credentials or provisioning profiles.
