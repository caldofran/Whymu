# AnatomyLab · Elbow demonstration

[Issue #6](https://github.com/caldofran/Whymu/issues/6) · [Run AnatomyLab](realitykit.md) · [A2 acceptance check](../product-requirements.md#acceptance-checks) · [Mesh sources and licence](README.md)

## Try the movement

Use the **AnatomyLab** scheme in Xcode. The study opens directly on the right arm. Entering from the full body belongs to [#11](https://github.com/caldofran/Whymu/issues/11).

| Español | English |
| --- | --- |
| Arrastra el antebrazo para doblar o estirar el codo. Arrastra el fondo para ver otro lado. | Drag the forearm to bend or straighten the elbow. Drag the background to see another side. |
| Mueve la barra o pulsa − y + para cambiar el giro en pasos de 10°. | Move the slider or press − and + to change the rotation in 10° steps. |
| Pulsa **Reproducir**, elige **Lento** y pulsa **Pausa** a mitad del recorrido. Cambia las capas o el idioma. | Press **Play**, choose **Slow** and press **Pause** halfway through. Change layers or language. |
| Con Reducir movimiento, usa **Siguiente postura** para avanzar de 25° en 25° sin reproducción automática. | With Reduce Motion, use **Next pose** to advance in 25° steps without continuous playback. |

Keyboard shortcuts include [ and ] for the angle, Space for playback or the next still pose, and R to restore the starting view. Use arrow keys to turn and tilt the camera. The plus and minus keys zoom the camera.

The [state](../../../Apps/iOS/AnatomyLab/ArmModel.swift) stores one rotation in degrees. Starting at rest plays to 100° and back once. A half-speed pass takes about 16 seconds and a normal pass about eight. Pause retains the direction. Manual edits interrupt playback. Changing layers or language freezes the pose so the child can compare. Opening the credits or leaving the app also pauses. [Motion controls](../../../Apps/iOS/AnatomyLab/MotionControls.swift) remain available with reduced motion.

## Scientific consistency review · 28 December 2026

**Decision.** Suitable for testing the interaction. A literature and geometry review identified the limitations below. No anatomy specialist has signed off on teaching the movement.

| What we checked | Observation and limit |
| --- | --- |
| Direction and other movements | [OpenStax Anatomy and Physiology 2e, §11.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs) describes the groups involved in bending and straightening the elbow. The forearm turns toward the biceps during flexion. The model omits other contributors such as the brachialis and anconeus. The radius and ulna turn together and the palm cannot rotate independently. |
| Hinge | [In vivo study of the elbow axis](https://pubmed.ncbi.nlm.nih.gov/12793560/) reports variation during flexion. The [pose code](../../../Apps/iOS/AnatomyLab/ElbowPose.swift) fixes one axis fitted to this sample near the distal humerus. In local metres its pivot is (−0.005, −0.0271, −0.0031) and direction is proportional to (−1, 0.145, −0.148). The humerus stays still. The 0–100° interval is an added rotation from the sampled pose. It has no clinical meaning or target range for a visitor. |
| Tissues | [Ultrasound study of fascicle lengths](https://pubmed.ncbi.nlm.nih.gov/27083062/) observed differences with elbow position in portions of two muscles. The prototype uses an authored change in the biceps outline and a bend around the back of the elbow for the triceps. One biceps mesh ends above the joint. There is no simulation of fibre length, muscle activation, force or conservation of volume. The envelope is an illustrated silhouette. |
| Selection | [ArmScene](../../../Apps/iOS/AnatomyLab/ArmScene.swift) updates visible mesh buffers and picks against the same posed triangles. A point on the forearm follows an arc around the hinge. In a nearly edge-on view or near the pivot, dragging vertically gives more control. The gesture mode stays fixed until release. |

### Visible limits

**ES** El giro se cuenta desde la postura inicial del modelo. El eje es fijo y la mano no aparece. La cubierta, los colores y los cambios de forma son aproximados. Faltan músculos. La demostración no mide la fuerza ni el movimiento de una persona.

**EN** Rotation starts at the model’s initial pose. The axis is fixed and the hand is absent. The surface, colours and shape changes are approximate. Some muscles are missing. The demonstration does not measure a person’s strength or range of motion.

### Verification and remaining review

- **A2 in the isolated study.** The [UI tests](../../../Apps/iOS/AnatomyLabUITests/ArmVisitTests.swift) ran on iPad Air 11-inch (M4) and iPhone 17 simulators running 27.3. The starting view, direct drag, 10° buttons, mid-pose, layer and language changes, both limits, changed viewing angles, slow playback, pause, reset and one complete replay passed. The iPad drag reached 60°. The debug launch argument `-ArmReduceMotion` exercises the same still-pose path as the system preference. Verify the system setting and physical touch response on hardware. The app and its ten unit tests and four UI tests ran independently of Whymu.
- [Pose tests](../../../Apps/iOS/AnatomyLabTests/ElbowPoseTests.swift) check the starting coordinates, limits, bone registration, surface and distal attachments. [State tests](../../../Apps/iOS/AnatomyLabTests/ArmTests.swift) cover pause, return direction, speed, manual input, gesture stability and reduced motion.
- An independent geometry check sampled each whole degree from 0 to 100 without detecting a crossing of either forearm bone through the humerus. An early shell let portions of both muscles extend outside it. The revised envelope enclosed all sampled vertices at 21 poses in 5° steps. These spot checks do not establish joint contact or anatomical accuracy. Some muscle and bone surfaces overlap at rest and during motion, especially near attachments.
- Before educational use, an anatomy reviewer should inspect lateral, anterior and posterior views at the start, halfway and the bent limit. Check the hinge location, joint spacing, attachment paths and the resulting silhouette against references. Record the reviewer’s role, date, findings, required changes and repeat result here. Keep this limitation visible until reviewed. Measure performance on hardware in [#7](https://github.com/caldofran/Whymu/issues/7).
