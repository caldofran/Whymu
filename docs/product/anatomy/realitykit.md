# AnatomyLab · Right arm

[Issue #5](https://github.com/caldofran/Whymu/issues/5) · [Sample decision and source IDs](README.md) · [A1](../product-requirements.md#acceptance-checks)

## Run the study

Follow the [native setup](../../native.md#build-the-native-app). Run `npm run native:prepare` and open `Apps/iOS/Whymu.xcodeproj` locally. Select **AnatomyLab** and run on an iPad or iPhone with iOS 18 or later. The home screen name is **Whymu Lab**. The [project specification](../../../Apps/iOS/project.yml) gives the study its own identity and tests. It shares the arm asset, renderer and controls with [Whymu](visit.md). The study loads from the bundle. It requires no network, camera, account or profile.

1. Drag the forearm to bend the elbow. Drag the background to turn or tilt the view. Pinch to zoom. Buttons and the arrow, plus and minus keys offer the same camera adjustments. See the [elbow study](elbow.md) for the angle controls and replay.
2. Select a visible part in the list or tap its geometry. A second tap clears it. Switch between ES and EN. The view and selection stay in place.
3. Hide **Músculos / Muscles** while the biceps is selected. Its highlight and list entry disappear. Tap through to the bone at the same spot.
4. Turn on **Superficie / Surface**. The opaque shell replaces the inside view and remembers its layer settings. Select the shell and hide it to return. The camera stays in place. If both inner layers are off, enable one to continue.
5. Press **Restablecer / Reset** or R to restore the original view, bones and muscles. The current language stays selected. A fresh launch starts in Spanish without selection.

The [state and loader](../../../Apps/iOS/AnatomyLab/ArmModel.swift) group the two biceps heads and three triceps heads for selection. The [RealityKit scene](../../../Apps/iOS/AnatomyLab/ArmScene.swift) builds a mesh per source ID. It uses a single frame of reference for all layers. Picking compares the nearest triangle along the view ray against the same visible parts used by the renderer. The [interface](../../../Apps/iOS/AnatomyLab/ArmExplorer.swift) lists only those parts.

## Reproduce the bundled asset

The [reviewed ZIP](README.md#inspect-the-sample) stays outside the repository. The [converter](convert_arm.py) checks its SHA-256 before reading the eight selected files. Rebuild only when changing the mesh conversion. The tests use the bundled JSON directly.

```sh
python3 -B docs/product/anatomy/convert_arm.py "$HOME/Downloads/isa_BP3D_4.0_obj_99.zip" Apps/iOS/AnatomyLab/Arm.json
python3 -B docs/product/anatomy/test_convert_arm.py
```

- Weld exact positions and keep the largest component per OBJ. This removes 13 disconnected fragments totalling 32 triangles. Reorient coordinates to (x, z, −y), centre all parts together and convert millimetres to metres. Recalculate smooth normals in RealityKit.
- Add an original, closed envelope using rounded elliptical sections. Its stable ID is `arm.right.skin`. It approximates the silhouette for selection only. The full-body skin file is excluded.
- Store nine indexed triangle meshes in [Arm.json](../../../Apps/iOS/AnatomyLab/Arm.json). The file is 549,385 bytes with 9,739 vertices and 19,470 triangles. The eight source parts account for 13,566 triangles. The envelope adds 5,904. These figures describe geometry and file size. Measure runtime memory and frame times in [#7](https://github.com/caldofran/Whymu/issues/7).

**BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International**. [Source](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The converted subset uses the changes above and illustrative colours. The in-app info button shows credit, source, licence and changes. See the [release checks](README.md#credit-and-release-checks-for-the-selected-sample).

## Verification

Run the [native tests](../../native.md#verification) with `-scheme AnatomyLab` for this study. [Geometry tests](test_convert_arm.py) check connectivity, edge winding and enclosure in the static pose. [Unit tests](../../../Apps/iOS/AnatomyLabTests/ArmTests.swift) check the bundle, visibility, camera state and picking through layers. [UI tests](../../../Apps/iOS/AnatomyLabUITests/ArmVisitTests.swift) attach screenshots to the Xcode test report.

**A1 prototype check · 28 December 2026.** On the iPad Air 11-inch (M4) and iPhone 17 simulators running 27.3, the same screen point selected the biceps and then the humerus after hiding muscles. The selected label cleared when the layer disappeared. A language change kept the selection. Tapping the envelope selected the surface. Reset and relaunch restored the expected layers. The three geometry checks passed and rebuilding the JSON produced identical bytes. Physical device validation is pending.

**Scope.** The model covers part of the right arm. It omits the hand, shoulder girdle, forearm muscles and other structures. There are no UV textures. Solid colours help distinguish structures. The surface is illustrative. [Issue #6](elbow.md) adds an experimental hinge and soft-tissue deformation. The motion still needs specialist review before educational use.
