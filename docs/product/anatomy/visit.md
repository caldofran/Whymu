# Visit Anatomy in Whymu

The Whymu entrance leads to a body schematic. Drag to turn it and pinch to zoom. The buttons offer the same adjustments. Tap the highlighted right arm on the drawing or choose **Right arm**. The drawing is an original Whymu orientation aid. Only the right arm opens a detailed model. The isolated **AnatomyLab** scheme still opens directly on the same arm model. [Right-arm asset and credits](README.md) · [RealityKit study](realitykit.md)

In the arm, select a visible structure on the model or in the list. Switch layers and compare the same elbow angle. The observation beside the structure list describes the current pose and visible bones. VoiceOver can read the same observation on the model. Use playback and pause, or step through the movement with the slider and buttons. Reduce Motion offers still poses. The body button returns to the schematic. Reopening the arm during a visit restores the layers, selection, pose, and viewpoint for the active explorer. The angle and depth also survive leaving the room or relaunching Whymu. Layers, viewpoint, and unfinished challenges are visit state.

## One movement, three depths

| Depth | Invitation |
| --- | --- |
| Descubre / Discover | Bend the elbow first and notice which part moves. |
| Explora / Explore | Compare two poses, then inspect different layers at a fixed pose. |
| Investiga / Investigate | Predict the result, keep the same layer and viewpoint, and change the angle to test your idea. This is provisional content for review. |

Choose any depth in the menu. The speaker reads the prompt and the selected structure’s explanation. Challenge narration also reads the prediction options or the current feedback. Changing the language keeps the depth, selected part, pose, and challenge step. The [shared source](../../../src/anatomy.ts) supplies equivalent Spanish and English prompts and notes. Run `npm run native:catalog` after editing it.

The optional arm challenge asks **What will the radius and ulna do when you bend the model’s elbow?** Make a prediction. Show only the bones. Keep the viewpoint fixed and compare two poses at least 20° apart. Use the regular model controls or **Show starting pose** and **Show bent elbow** for 0° and 60°. You can turn on a clue, pause guidance, keep exploring, retry an observation, or skip. A correct observation saves `anatomy.elbow` once for the current explorer. Switching explorers during a room visit changes the active draft. Replaying a completed challenge leaves one discovery in the passport.

## Science and credits

| Idea to show | Simplification to watch for | Source |
| --- | --- | --- |
| The humerus meets the radius and ulna at the elbow. Both forearm bones move when the model bends. | The humerus is fixed for this comparison. The starting angle is an offset for this sample and the hinge has one fixed axis. The display is a demonstration of the model’s movement. | [OpenStax §8.2, Bones of the Upper Limb](https://openstax.org/books/anatomy-and-physiology-2e/pages/8-2-bones-of-the-upper-limb) · [Whymu elbow geometry review](elbow.md) |
| The biceps helps bend the elbow and the triceps helps straighten it. | Other muscles also contribute. The changes in silhouette are illustrative. Size, colour, and changes of shape give no measurement of force or muscle effort. | [OpenStax §11.5, Muscles of the Pectoral Girdle and Upper Limbs](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs) |
| Turning the palm adds a different motion. | The model stops at the wrist and shows bending and straightening only. In pronation the radius crosses over the ulna. | [OpenStax §9.5, Types of Body Movements](https://openstax.org/books/anatomy-and-physiology-2e/pages/9-5-types-of-body-movements) |

The app includes the mesh credit and the description of changes in the arm’s info sheet. BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. The tagged right-arm subset is converted to the app’s meshes, coloured, posed around a demonstration hinge, and covered by an optional original shell. Compare the [source subset and licence terms](README.md#permissions-by-use) and [conversion notes](realitykit.md).

Anatomy specialist sign-off, the family trial, and distribution review are pending. Ask a child to use the model to show which bones moved, then name one motion that this model cannot demonstrate. Check that the fixed upper arm and illustrative muscle shape did not suggest that the shoulder never moves or that muscles can be assessed from their colour or size.

## Engineering checks

Use the [native verification commands](../../native.md#verification) for the Whymu and AnatomyLab schemes. Native tests exercise the real bundle asset, hidden-layer picking, zoom limits, angle and layer restoration after an arm visit, and the pause, compare, retry and finish steps. The Node tests check matching bilingual IDs and the generated catalog.

In Instruments, filter the Points of Interest track to subsystem `org.caldofran.Whymu`, category `Anatomy`. **Decode arm asset**, **Build arm viewport**, and **Update arm pose** mark decode, initial renderer creation, and CPU work from a changed pose. Use rendering frame timing and memory instruments for GPU frame delivery and process memory. Measure thermal behaviour on the target iPad. A simulator can validate the visit flow and diagnostic capture. Hardware validation is pending. [Performance issue #7](https://github.com/caldofran/Whymu/issues/7)
