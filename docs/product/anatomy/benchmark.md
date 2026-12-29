# Arm performance on iPad

[#7](https://github.com/caldofran/Whymu/issues/7) · [T2](../product-requirements.md#acceptance-checks) · [Family build](../review/README.md)

**Original arm review** — Keep the [eight source meshes and one illustrative shell](realitykit.md#reproduce-the-bundled-asset) for interaction checks. Use a lightweight schematic to locate the arm. Defer a detailed body, further paid models and external testing. The asset cost is USD 0. No budget for rigging or independent review has been agreed. Keep the [attribution and packaging conditions](README.md#credit-and-release-checks-for-the-selected-sample) with the model.

The integrated [Whymu visit](visit.md) now uses the [3D atlas](lab2.md) in place of the schematic. Measure initial load, all four layers and repeated switches between the body and the moving arm separately. The arm measurements below cover only the smaller model.

The [motion review](elbow.md) records a fixed hinge, approximate attachment paths, missing anatomy and residual overlaps. An anatomy specialist still needs to check both views, three poses, diagrams, spoken text and the two languages. Record role, date, revision, corrections and repeat result. A fast incorrect movement fails the trial.

## Proposed limits for the first physical run

These are engineering targets to test. No physical measurement was authorized for this review. A simulator can verify the route, controls and saved state. Its host CPU, memory, GPU and temperature cannot qualify an iPad.

| Metric | Proposed limit | Measure the same way before and after the loop |
| --- | --- | --- |
| First usable arm | ≤ 3 s cold, ≤ 1.5 s on re-entry | From launch of AnatomyLab or tap on Right arm to a rendered frame and responsive + control. Report the slowest of three runs of each type. |
| Motion | At least 95% of presented frame intervals ≤ 40 ms during normal replay, no stall over 250 ms | Record device display intervals with Instruments Game Performance or a Metal trace. Compare first and last 30 s of normal playback. Exclude intentional pauses and reduced-motion steps. |
| Memory | Peak physical footprint ≤ 350 MiB in the lab and ≤ 500 MiB for Whymu. Growth ≤ 30 MiB on the same screen after warm-up | Sample the app process footprint in Instruments. Record peak and settled values after 10 s idle. Inspect retained views and textures if the last three cycles keep growing. |
| Heat and recovery | No serious or critical thermal state, no memory warning, termination or loss of pose. Responsive ≤ 2 s after returning | Log thermal state each minute and on a change using the device trace. Check the first and last background cycles. If unavailable, record the metric as missing. |

Use the **10th-generation iPad**, the same OS, brightness, orientation, charging state and ambient conditions for repeats. Start cool, with Low Power Mode off. Record source revision, app version and build, Xcode, instrument template and session duration. Use a locally signed, optimized Profile build without a debugger. Do not mix the standalone study and integrated app traces. Repeat without Instruments if instrumentation itself changes interaction.

1. Launch the study three times. Time the first useful interaction. In Points of Interest inspect the `org.caldofran.Whymu` subsystem and `Anatomy` category. Separate `Decode arm asset`, `Build arm viewport` and `Update arm pose` intervals from presentation time. CPU signposts alone cannot measure displayed frames.
2. Warm up with one complete cycle. For ten minutes alternate normal replay, a paused intermediate pose, hiding and restoring muscles, covering and uncovering the arm, zoom, rotation and slow replay. Repeat 0°, 50° and 100° from front and side. Select the same point through two layers. Repeat normal replay in the last minute.
3. Background for 30 s during the first and final cycles. Confirm the paused angle and selection on return. Repeat in Whymu with narration and ten trips through the entrance, Órbita and Anatomy. Leave each 3D view before opening the next. Inspect the memory graph for retained scenes.
4. Repeat with sound muted and reduced motion. Check deliberate steps, no unexpected motion, reset and recovery. Keep the results separate from playback timings.

| Physical run | Cold / warm | Frame p95 / max | Peak / settled growth | Heat / resume | Decision |
| --- | --- | --- | --- | --- | --- |
| AnatomyLab | Pending | Pending | Pending | Pending | Hold expansion |
| Whymu | Pending | Pending | Pending | Pending | Hold pilot |

On failure, record the interval, failing pose, view and layer. Fix retention or repeated buffer work first. If mesh cost dominates, repeat with the three bone files only, then restore each muscle group and shell separately. A bone-only build cannot pass the layer or learning checks. Replace the asset if simplification breaks picking or anatomical fidelity. Repeat the failed case and the complete session on the same iPad before revising any limit.

## Simulator diagnostics · 28 December 2026

The [benchmark tests](../../../Apps/iOS/AnatomyLabUITests/ArmPerformanceTests.swift) ran in Debug, AnatomyLab 1.0.0 (1), Xcode 27.3 (27C47), iPad 10th-generation **simulator** on iPadOS 27.3. Other simulator checks were running on the same Mac. The first run failed because the launch test called `stopMeasuring()` while using automatic stop. The corrected run passed both tests. The memory loop verifies playback, pause, layer changes, background, foreground, unchanged angle and a further manual step.

| XCTest metric | Three recorded samples | Interpretation |
| --- | --- | --- |
| App launch until responsive | 3.17, 3.15, 4.53 s | First responsive presentation. The scene can still be loading. |
| Scripted interaction | 9.06, 9.21, 10.51 s | Includes process launch, XCTest waits, finding +, tapping it and reading 10°. |
| Peak app memory | 51,956, 58,248, 63,507 kB | XCTest peak per iteration. The earlier series was near 64,300 kB. |

### Repeat without concurrent test runs

After the museum suites finished, the two performance tests passed again on the same simulated iPad. The final Debug build included the larger motion control targets. First responsive presentation took 2.82, 2.74 and 2.84 s. The full scripted interaction took 8.68, 8.60 and 8.60 s. Peak app memory was 52,202, 52,267 and 52,251 kB. The pause, layer, background and recovery assertions passed in every measured loop.

The earlier increase in peak memory did not recur in this short run. The build and host workload both changed, so the difference cannot be attributed to either change alone. Inspect retention in the longer hardware session. These runs cannot establish displayed frame intervals, heat or the physical acceptance thresholds.

From the repository root, run `npm run native:prepare` and use this filter with an installed simulator.

```sh
xcodebuild test -project Apps/iOS/Whymu.xcodeproj -scheme AnatomyLab \
  -destination 'platform=iOS Simulator,name=iPad Air 11-inch (M4)' \
  -parallel-testing-enabled NO -only-testing:AnatomyLabUITests/ArmPerformanceTests
```
