# Whymu roadmap

[Vision](vision.md) · [Learning principles](educational-principles.md) · [Family beta requirements](product-requirements.md) · [GitHub issues](https://github.com/caldofran/Whymu/issues?q=is%3Aissue%20label%3Awhymu)

**First goal** — A child can move between Órbita and Anatomy, make a discovery and show it to someone else on a shared iPad. A family trial will tell us what to build next.

## Milestones

The [Laboratorio implementation sequence](../design/implementation.md) maps the next interface to the existing rooms, profiles and family checks. The expanded design catalogue is a sizing exercise. Its contents do not add release commitments.

Each version links to the live work in GitHub. These are decision points, with no promised release dates. The jump from 0.5 to 0.8 leaves space for iteration after the family trial.

| Milestone | Work | Evidence needed to move on |
| --- | --- | --- |
| [0.1 · Museum prototype](https://github.com/caldofran/Whymu/milestone/1) | Compare a walkable museum, touchable dioramas and a direct gallery. Try visual identities and an optional guide. | A bilingual iPad prototype shows how to enter either room and return. Record the choice and its trade-offs. |
| [0.2 · Moving arm on iPad](https://github.com/caldofran/Whymu/milestone/2) | Compare model sources and rights. Prototype the elbow, layers and motion. | Record a physical iPad run, scientific review, licensing path and costs. Choose to proceed, simplify or change assets before buying a full model. |
| [0.3 · Órbita inside Whymu](https://github.com/caldofran/Whymu/milestone/3) | Add the entrance, preserve profiles, move astronomy controls into the room and retain existing routes. | An existing explorer can visit Órbita, return and reopen the ISS from the widget without losing progress. |
| [0.4 · Bones and muscles](https://github.com/caldofran/Whymu/milestone/4) | Connect the body view, skeleton, muscle groups and moving arm. Add two explanation depths and one optional quest. | A child can find the elbow, change layers and demonstrate a movement in either language. |
| [0.5 · Family beta](https://github.com/caldofran/Whymu/milestone/5) | Check both rooms offline, then observe repeated visits at home. | Run the [acceptance checks](product-requirements.md#acceptance-checks). Record a decision to continue, revise or pause. |
| [0.8 · Learning paths and passport](https://github.com/caldofran/Whymu/milestone/6) | Remember depth per room, connect discoveries and pilot a What if experiment. Select the next anatomy exhibit using trial findings. | Revisit discoveries across rooms, run a prediction and compare the outcome. Verify separate profiles. |
| [0.9 · Wider family pilot](https://github.com/caldofran/Whymu/milestone/7) | Review science, asset rights, privacy and accessibility before a wider TestFlight pilot. | Families outside the development household can start independently. Resolve blocking findings and document remaining risks. |
| [1.0 · App Store decision](https://github.com/caldofran/Whymu/milestone/8) | Review the name, costs, possible pricing and support. Prepare bilingual store materials if release is approved. | Record a release or hold decision. Distribution requires explicit approval and a verified release candidate. |

## Museum prototype

The [entrance study](entrance/README.md) led to touchable 3D dioramas and the Pliegue identity. The [bilingual prototype](entrance/pliegue/README.md) uses folded paper and wood in the lobby. Inside each room the material and lighting serve the observation. The guide is optional. The native review build opens the museum. The web client opens Órbita.

The [review report for #7–25](review/README.md) tracks what can be tested locally. The two rooms share navigation and profiles. The [body atlas](anatomy/lab2.md) and moving arm now share a [room](anatomy/visit.md). Both still need a [physical performance check](anatomy/benchmark.md) in Whymu. The passport, Investigate and the Moon comparison are reversible experiments pending [family observations](review/family.md). Further anatomical assets and [distribution](review/release.md) remain on hold.

| Issue | Decision or next check |
| --- | --- |
| [#1 · Entrance](https://github.com/caldofran/Whymu/issues/1) | Chosen after comparing three routes. Tap the model or label once to enter. Return in one tap with focus restored. |
| [#2 · Identity](https://github.com/caldofran/Whymu/issues/2) | Chosen after comparing Taller and Lumen, then [three Taller variants](entrance/taller/README.md). Use Pliegue, a folded-paper kingfisher, with optional [reactions](entrance/pliegue/README.md#reactions-to-discoveries). |
| [#3 · Test the entrance on iPad](https://github.com/caldofran/Whymu/issues/3) | Prototype issue closed by request. The [first visit and M1 checks](entrance/pliegue/first-visit.md) on physical hardware remain pending. Record the observation and repeat result before claiming validation. |
| [#4 · Compare anatomical models](https://github.com/caldofran/Whymu/issues/4) | [Arm sample and rights review](anatomy/README.md). Use eight BodyParts3D meshes for selection. Start with the three bones if necessary. No purchase proposed. |
| [#5 · Prototype arm selection and layers](https://github.com/caldofran/Whymu/issues/5) | [AnatomyLab](anatomy/realitykit.md) isolates the right arm in RealityKit. Inspect bones, muscles and an illustrative surface using the model or the bilingual list. |
| [#6 · Control elbow motion](https://github.com/caldofran/Whymu/issues/6) | [Elbow demonstration](anatomy/elbow.md) with one pose across layers, manual controls and slow replay. Specialist review of the axis and soft tissues remains open. |
| [#7 · Measure performance](https://github.com/caldofran/Whymu/issues/7) | [Proposed limits and physical run](anatomy/benchmark.md). Keep simulator observations separate. |
| [#8 · Protect existing progress](https://github.com/caldofran/Whymu/issues/8) | [Synthetic profiles and repeatable upgrade checks](upgrade.md). |

## Order of work

1. Carry the chosen entrance into a physical first visit. Independently test the [arm sample](anatomy/README.md) in isolation before integrating either room.
2. Use the [first iPad run](https://github.com/caldofran/Whymu/issues/7) to set a measurable performance budget. If an asset fails, retain the small arm experiment and revisit the asset choice before expanding it.
3. Build the entrance around the working Órbita experience. Keep the app usable at every step. [Integrate Anatomy](https://github.com/caldofran/Whymu/issues/11) after both the interaction and room navigation work.
4. [Evaluate the family trial](https://github.com/caldofran/Whymu/issues/16) before scaling up. Candidates for the next exhibit include the heart and circulation, breathing and digestion. Revisit the nervous system after testing the earlier exhibits.
5. Keep new disciplines, commerce and additional platforms outside the pilot. Revisit them when a concrete observation or cost justifies it. [Decide whether to publish](https://github.com/caldofran/Whymu/issues/24) after the wider pilot.

## Keeping the plan useful

GitHub tracks owners, dependencies, progress and test evidence. Close issues against their acceptance checks. Update this document when the intended outcome or sequence changes. Record any change to the beta scope against its [requirements](product-requirements.md). Use anonymous findings in the public repository.
