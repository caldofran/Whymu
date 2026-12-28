# Whymu family beta requirements

[Vision](vision.md) · [Learning principles](educational-principles.md) · [Roadmap](roadmap.md)

**Whymu 0.5** The first family beta is a usable two-room visit. The arm prototype in 0.2 is an earlier opportunity to watch children explore. Nothing here changes the current app until implemented.

## Acceptance checks

Use a physical 10th-generation iPad for the pilot. Repeat the core visit in Spanish and English. Use fictional profiles for reproducible checks and screenshots.

| ID | Scenario | Evidence of success |
| --- | --- | --- |
| M1 | Enter and leave a room | Open either room directly, explore, return to the entrance and open the other. Navigation is visible with touch and accessible with a keyboard or pointer. No mandatory tutorial. |
| M2 | Share a device | Restore an existing Órbita profile, visit both rooms, switch to another explorer and relaunch. Only the active explorer receives discoveries. Existing progress survives the upgrade. |
| M3 | Revisit Órbita | Select a planet, use the clock, hear a fact and complete a mission. Open the ISS widget link from a cold start. The station opens for the intended profile. |
| A1 | Inspect the body | Rotate, zoom, reset and select a labelled structure. Show or hide the surface, skeleton and supported muscle groups. A hidden layer cannot capture taps. Indicate the extent of available anatomy. |
| A2 | Bend the elbow | From the body, focus the arm. Move through flexion and extension, pause midway, switch layers and replay slowly. The angle stays fixed during layer changes. The model clearly identifies the demonstration. |
| A3 | Try a challenge | Start one optional arm challenge. Explore freely for a clue, return, retry and finish. Guided and free exploration share the same model. |
| L1 | Choose an explanation | Try Discover and Explore on the arm. Change language mid-activity. Keep the selection, pose, depth and challenge state. Confirm equivalent narration, labels, hints and feedback. |
| L2 | Use different controls | Complete the core visit with sound off and reduced motion. Test VoiceOver, keyboard and pointer access. Provide an alternative to dragging and pinching. |
| T1 | Explore offline | After installation, launch offline and complete the core visit without an account or permissions. Distinguish stale or demonstration ISS data. Reconnect without losing progress. |
| T2 | Revisit on hardware | Repeat room changes, pose changes and narration. Log frame timing, peak memory, thermal behaviour and failures against the prototype budget. Verify recovery after backgrounding. |

## Technical boundaries

- Preserve the existing app identity, profile IDs, saved progress, optional sync and `orbita://iss` routing. Test migration with a copy of representative data. Do not use real family records in fixtures.
- Start with the [SwiftUI entry point](../../Apps/iOS/App/OrbitaApp.swift) and [profile store](../../Apps/iOS/App/Games/PlayerStore.swift). Keep the simulation clock and astronomy tools in Órbita. Share language, profiles and navigation. Load only the active 3D room.
- Keep the [shared content workflow](../native.md#extend-the-app) for bilingual educational material. Give discoveries stable room and activity IDs. Introduce shared modules when two rooms actually need them.
- Use the existing [native checks](../native.md#verification) and [web checks](../../README.md#tests) for implementation work. Record browser profiles, simulator runs and physical hardware results separately. An iPad browser profile cannot verify RealityKit performance.

## Family trial

Run short visits on different days. Start with “Show me something you can change.” Let the child choose a room. Avoid demonstrating the controls first. Offer a clue if needed and note where it helped. Later, ask “Can you show me what changed?” Leave the next visit optional.

Keep raw observations private. In GitHub, report only the build, anonymous task, observed difficulty, suggested change and the result of a repeat attempt. Exclude names, photos, voices, account data and identifying quotes. The trial does not require telemetry.

| Evidence | Decision |
| --- | --- |
| Each explorer can enter a room, manipulate the exhibit and show a change. At least one later visit is self-initiated. Progress and performance checks pass. | Continue to deeper content. Treat this as a family signal, with broader validation still ahead. |
| A child repeatedly needs directions or cannot explain the result. | Revise the interaction or explanation and repeat that task. |
| The model is misleading, rights are unclear, progress is lost or the device cannot sustain the interaction. | Pause the affected work. Resolve the blocker and repeat the check before expanding. |

## Later scope

A complete organ catalogue, the third depth, a cross-room passport, a notebook, a guide character, new AR experiences and purchases can wait. A release to other families needs a separate review of rights, privacy, accessibility and scientific accuracy.
