# Exploring the body by layer

Feasibility study · 29 December 2026 · [Current visit](visit.md) · [Apple API notes](apple-apis.md)

**Recommendation.** Use a head-to-foot 3D figure to explore where structures are and what surrounds them. Load a more detailed model for one movement at a time. Use interactive drawings for sequences and for a fixed viewpoint when depth makes an exercise hard to follow. Start with one free dataset. The [standalone atlas](lab2.md) and [integrated visit](visit.md) now use this model for internal testing.

## What made the original model look simple?

The earlier body screen projected 17 rounded strokes onto a SwiftUI canvas. Rotating that drawing cannot reveal a skeleton. The [arm scene](../../../Apps/iOS/AnatomyLab/ArmScene.swift) already uses RealityKit. The [converted asset](realitykit.md) contains eight anatomical meshes, an elliptical cover, uniform colours and no texture coordinates. The [elbow](elbow.md) has a fitted hinge and approximate muscle motion. More elaborate lighting alone would leave the missing anatomy and deformation unchanged.

## What the proof established

The [official BodyParts3D 4.0 IS-A archive](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/data-7.html) matched the [arm study digest](README.md#inspect-the-sample). The [index](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_element_parts.txt) contains 2,234 distinct element IDs. One file can belong to many categories. The [source](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/README_e.html) represents an adult male. The overview keeps the common anatomical coordinates, converts millimetres to metres for USD, welds matching vertices within each piece, simplifies each piece with [meshoptimizer](https://github.com/zeux/meshoptimizer), groups it, recalculates normals and applies illustrative materials.

| Display layer | Distinct OBJ files used | Selectable groups | Source triangles | Preview triangles |
| --- | ---: | ---: | ---: | ---: |
| Skeleton, including teeth and costal cartilage | 248 | 16 | 568,624 | 114,104 |
| Muscles and muscle parts | 403 | 8 | 2,311,852 | 263,958 |
| Selected organs and airways | 222 | 11 | 469,778 | 95,796 |
| Vessel segments | 974 | 2 | 1,614,408 | 323,095 |
| Total | 1,847 | 37 | 4,964,662 | 796,953 |

These are geometry counts. The overview groups both sides of some structures together. It omits skin, lung surfaces and other structures. Bronchial branches alone can give a misleading impression of empty space. The heart group contains walls. The model has no rig, breathing, blood flow or muscle simulation. Seams, intersections and the accuracy of simplified shapes need review, especially near the ribs, abdominal wall and small vessels.

The study produced two local previews. The native apps now bundle the [USDZ](../../../Apps/iOS/AnatomyLab2/Atlas.usdz) with a [manifest](../../../Apps/iOS/AnatomyLab2/Atlas.json) mapping each group to its source IDs.

- **Whymu.usdz** weighs 12,410,637 bytes. Apple's `xcrun usdchecker --arkit` passed. A macOS RealityKit check loaded the file with `Entity(contentsOf:)`, counted 37 descendants with a model component and found the four named layers. Disabling `Bones` disabled `ribs` in the hierarchy while `heart` stayed enabled. Re-enabling restored both. This checked loading and flags only. The USDZ itself has no exercise controls.
- **Anatomia.html** is a standalone [Three.js](https://threejs.org/) viewer. It uses a separate copy of the same simplified geometry with positions rounded to 0.1 mm. Offline Chrome and WebKit checks with an iPad browser profile covered layer switches, the chest comparison, selecting the heart by touch, isolation, switching languages and portrait and landscape layouts. Chrome also exercised drag and pinch. Neither test measured a physical iPad or native frame delivery.

**Credit.** BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. [Source and terms](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [Distribution checks](README.md#permissions-by-use). Keep the credit, source and changes with derived files.

## Original iPad proposal

1. **Explore.** Replace the schematic inside [AnatomyRoom](../../../Apps/iOS/App/Anatomy/AnatomyRoom.swift) in an isolated build. Start with the skeleton. Preserve angle and zoom as layers change. Offer large touch targets, rotation buttons, keyboard controls and an equivalent VoiceOver list. Use [asynchronous entity loading](https://developer.apple.com/documentation/realitykit/loading-entities-from-a-file) and keep the hierarchy. Separate heavy layers into local packages if memory warrants it. Vessels alone account for about 41% of preview triangles. Hidden entities may still occupy memory.
2. **Choose a part.** Use a few large regional targets first. Refine the nearest visible hit in the selected region. Avoid testing every triangle in the atlas on every drag. Check selection through gaps and disable hidden targets. Split paired structures and general groups when a lesson needs specificity. Keep source IDs and the mapping to `arm.right.*` distinct from bilingual strings.
3. **Look closer.** Restore the overview on return. Open a separate elbow with better hand and forearm geometry, a reviewed pivot, joint weights and corrective muscle shapes. Compare key poses from multiple sides. Use [Reality Composer Pro, materials and animation controls](apple-apis.md) for assembly and appearance. Rigging and anatomical review are the main specialist work. A camera scan cannot supply the interior. No camera, AR session or custom Metal renderer is needed for the initial test.
4. **Compare a fixed view.** For a 2D alternative, use SwiftUI shapes with accessible controls, or render matching views from the reviewed meshes and add touch regions. Share the same angle, part IDs, prompts and progress. Run the same task with both presentations before paying for more content.

| Learning question | Interaction | What to observe |
| --- | --- | --- |
| ¿Dónde está el corazón? / Where is the heart? | In the viewer, zoom to the chest, predict, uncover the heart, restore the ribs and turn sideways. See [NHLBI heart anatomy](https://www.nhlbi.nih.gov/health/heart/anatomy). | Can the child point to the location again with the skeleton present? Check the missing [lungs](https://www.nhlbi.nih.gov/health/lungs/respiratory-system) did not suggest an empty chest. |
| ¿Qué se mueve al doblar el codo? / What moves when the elbow bends? | Compare the [existing elbow task](visit.md) at the same two angles in 3D and in a proposed side drawing. | Can the child identify the moving bones and explain the model's limit without a hint? |
| ¿Por dónde pasa la sangre? / Where does blood travel? | Proposed 2D cutaway. Step through a [reviewed path](https://www.nhlbi.nih.gov/health/heart/blood-flow), predict the next stop and replay. | Can the child trace the order without relying on colour? Avoid inferring flow from the static vessels. |

## Decision before integration

Run the [ten-minute protocol](benchmark.md) on a physical 10th-generation iPad. Include the all-layers view, rapid toggles, selecting through hidden layers, a trip to the arm and return. Target a usable view within 3 s cold and 1.5 s warm, 95% of moving frame intervals at or below 40 ms, peak Whymu footprint at or below 500 MiB and no serious thermal state. These remain targets. Reduce distant detail and unload costly systems first if the device struggles.

Before a family trial, review anatomy, omissions, poses, accessible text and both languages with a specialist. Alternate the order of the 3D and 2D versions across visits. Record independent completion, hints, wrong selections and the child's explanation. Keep 3D for tasks where a second viewpoint helps. Prefer a guided drawing for a task if the child spends the visit fighting the camera or learns an incorrect relationship. Preserve the [existing passport and activity](visit.md) across presentations.
