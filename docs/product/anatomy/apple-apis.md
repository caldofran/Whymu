# Apple APIs for the right elbow

[AnatomyLab](realitykit.md) · [Elbow movement and limits](elbow.md) · [Native deployment target](../../native.md)

The existing [arm viewport](../../../Apps/iOS/AnatomyLab/ArmScene.swift) can test a more realistic asset offline. Keep its [non-AR camera](https://developer.apple.com/documentation/realitykit/arview/cameramode-swift.enum/nonar) and controls for the comparison. SwiftUI’s [RealityView](https://developer.apple.com/documentation/realitykit/realityview) also works on iPadOS 18. Its iPad initializer uses `RealityViewCameraContent`. The examples with view attachments target visionOS. Keep labels and controls in SwiftUI outside the scene.

## What goes in the app

1. **Author the arm.** Prepare separate structures in one coordinate system. Author the joint, skin weights, corrective shapes and texture coordinates in the source model. Apple lists skeletons, skeletal animation and blend shapes in its [RealityKit USD support table](https://developer.apple.com/documentation/usd/validating-usd-files). [Reality Composer Pro](https://developer.apple.com/reality-composer-pro) is an optional Mac tool for assembling and previewing the scene. Xcode can [package its assets](https://developer.apple.com/videos/play/wwdc2023/10273/) for the app.
2. **Load locally.** Bundle a self-contained USDZ or the compiled scene with both targets. Use [`try await Entity(named:in:)`](https://developer.apple.com/documentation/realitykit/entity/init%28named%3Ain%3A%29) with the appropriate bundle. Preserve the [entity hierarchy](https://developer.apple.com/documentation/realitykit/loading-entities-from-a-file) so each visible structure remains addressable. `loadModel` flattens it. Map asset paths to the existing `arm.right.*` IDs separately from translated labels.
3. **Check the surface.** Compare the existing key and fill lights against a bundled environment using [ImageBasedLightComponent](https://developer.apple.com/documentation/realitykit/imagebasedlightcomponent) and its [receiver](https://developer.apple.com/documentation/realitykit/imagebasedlightreceivercomponent), both available on iPadOS 18. Try matte, nonmetallic [PhysicallyBasedMaterial](https://developer.apple.com/documentation/realitykit/applying-realistic-material-and-lighting-effects-to-entities) with base color, roughness and tangent-space normal maps. The [current meshes lack UVs](realitykit.md#reproduce-the-bundled-asset). Normal maps add shading detail. Correct the silhouette in geometry.

## One angle drives the pose

Keep the [demonstration angle](elbow.md) as the input for drag, steps and replay. The following APIs all support iPadOS 18.

| Approach | What to verify |
| --- | --- |
| Authored rig | Write the elbow rotation relative to rest through [SkeletalPosesComponent](https://developer.apple.com/documentation/realitykit/skeletalposescomponent). Resolve the joint by name and keep joint names and transforms in matching order. Check that the upper arm stays fixed. |
| Corrective shapes | Drive authored muscle and surface corrections from the same angle. Derive [BlendShapeWeightsMapping](https://developer.apple.com/documentation/realitykit/blendshapeweightsmapping) from each imported mesh and update [`BlendShapeWeightsComponent.weightSet`](https://developer.apple.com/documentation/realitykit/blendshapeweightscomponent/weightset). Check target names after export. An unmatched name can silently have no effect. |
| Procedural geometry | [LowLevelMesh](https://developer.apple.com/documentation/realitykit/lowlevelmesh) supports frequent CPU or Metal updates. The current Swift path keeps the posed vertices available for selection. Retain it as the reference when comparing pose quality and frame times. |

**Test selection during bending.** The current renderer intersects a [view ray](https://developer.apple.com/documentation/realitykit/arview/ray%28through%3A%29) with the nearest visible posed triangles. [ARView hit tests](https://developer.apple.com/documentation/realitykit/arview/hittest%28_%3Aquery%3Amask%3A%29) use collision shapes. Targeted SwiftUI gestures also use [InputTargetComponent and collision shapes](https://developer.apple.com/documentation/realitykit/inputtargetcomponent). With an imported rig, update picking geometry with the pose and exclude hidden layers. At the start, midpoint and end, tap the muscle edge, hide muscles and repeat at the same point. Check the exposed bone from another view too.

## Interactive side view

For a fixed view, use one SwiftUI [Shape](https://developer.apple.com/documentation/swiftui/shape) per visible structure. Rotate the forearm about the drawn pivot and interpolate reviewed muscle outlines. Use the same posed outlines for [hit testing](https://developer.apple.com/documentation/swiftui/view/contentshape%28_%3Aeofill%3A%29). This keeps the bend easy to compare but needs another drawing to show the reverse side.

[Canvas](https://developer.apple.com/documentation/swiftui/canvas) can draw the layers together. Individual drawing operations have no built-in touch or accessibility targets. Overlay buttons or test paths in front-to-back order. For either renderer, retain the bilingual part list, slider, keyboard controls and reduced-motion steps. A custom angle control can expose [VoiceOver adjustments](https://developer.apple.com/documentation/swiftui/view/accessibilityadjustableaction%28_%3A%29).

## Camera boundary

[Vision’s 3D pose request](https://developer.apple.com/documentation/vision/detecthumanbodypose3drequest) estimates body points from images. [ARKit body tracking](https://developer.apple.com/documentation/arkit/arbodytrackingconfiguration) uses the rear camera. Neither supplies internal muscle geometry. Keep both out of `anatomy.elbow`. Any separate live AR experiment needs [device support and camera permission checks](https://developer.apple.com/documentation/arkit/verifying-device-support-and-user-permission).

These are documented capabilities. Verify the exported asset offline on an iPad running the minimum OS and [measure on hardware](benchmark.md) before choosing a renderer. The movement still needs anatomy review.
