# Whymu roadmap

[Vision](vision.md) · [Learning principles](educational-principles.md) · [Family beta requirements](product-requirements.md) · [GitHub issues](https://github.com/caldofran/solar-system/issues?q=is%3Aissue%20label%3Awhymu)

**First goal** — A child can move between Órbita and Anatomy, make a discovery and show it to someone else on a shared iPad. A family trial will tell us what to build next.

## Milestones

Each version links to the live work in GitHub. These are decision points, with no promised release dates. The jump from 0.5 to 0.8 leaves space for iteration after the family trial.

| Milestone | Work | Evidence needed to move on |
| --- | --- | --- |
| [0.1 · Museum prototype](https://github.com/caldofran/solar-system/milestone/1) | Compare a walkable museum, touchable dioramas and a direct gallery. Try visual identities and an optional guide. | A bilingual iPad prototype shows how to enter either room and return. Record the choice and its trade-offs. |
| [0.2 · Moving arm on iPad](https://github.com/caldofran/solar-system/milestone/2) | Compare model sources and rights. Prototype the elbow, layers and motion. | Record a physical iPad run, scientific review, licensing path and costs. Choose to proceed, simplify or change assets before buying a full model. |
| [0.3 · Órbita inside Whymu](https://github.com/caldofran/solar-system/milestone/3) | Add the entrance, preserve profiles, move astronomy controls into the room and retain existing routes. | An existing explorer can visit Órbita, return and reopen the ISS from the widget without losing progress. |
| [0.4 · Bones and muscles](https://github.com/caldofran/solar-system/milestone/4) | Connect the body view, skeleton, muscle groups and moving arm. Add two explanation depths and one optional quest. | A child can find the elbow, change layers and demonstrate a movement in either language. |
| [0.5 · Family beta](https://github.com/caldofran/solar-system/milestone/5) | Check both rooms offline, then observe repeated visits at home. | Run the [acceptance checks](product-requirements.md#acceptance-checks). Record a decision to continue, revise or pause. |
| [0.8 · Learning paths and passport](https://github.com/caldofran/solar-system/milestone/6) | Remember depth per room, connect discoveries and pilot a What if experiment. Select the next anatomy exhibit using trial findings. | Revisit discoveries across rooms, run a prediction and compare the outcome. Verify separate profiles. |
| [0.9 · Wider family pilot](https://github.com/caldofran/solar-system/milestone/7) | Review science, asset rights, privacy and accessibility before a wider TestFlight pilot. | Families outside the development household can start independently. Resolve blocking findings and document remaining risks. |
| [1.0 · App Store decision](https://github.com/caldofran/solar-system/milestone/8) | Review the name, costs, possible pricing and support. Prepare bilingual store materials if release is approved. | Record a release or hold decision. Distribution requires explicit approval and a verified release candidate. |

## Where to start

Four issues can start independently. The first two feed the [tappable prototype](https://github.com/caldofran/solar-system/issues/3). The other two address risks that could change the implementation.

| Start here | Bring back |
| --- | --- |
| [#1 · Compare museum entrances](https://github.com/caldofran/solar-system/issues/1) | Three routes into a room and back, with a recommendation. |
| [#2 · Explore the visual identity](https://github.com/caldofran/solar-system/issues/2) | Two visual directions, each usable without a guide character. |
| [#4 · Compare anatomical models](https://github.com/caldofran/solar-system/issues/4) | A sample we can legally prototype, a fallback and a cost comparison. |
| [#8 · Protect existing progress](https://github.com/caldofran/solar-system/issues/8) | Synthetic profiles and repeatable upgrade checks. |

## Order of work

1. Start the visual comparison and the model search in parallel. The entrance can use stand-in artwork. Anatomy research can use a standalone scene.
2. Use the [first iPad run](https://github.com/caldofran/solar-system/issues/7) to set a measurable performance budget. If an asset fails, retain the small arm experiment and revisit the asset choice before expanding it.
3. Build the entrance around the working Órbita experience. Keep the app usable at every step. [Integrate Anatomy](https://github.com/caldofran/solar-system/issues/11) after both the interaction and room navigation work.
4. [Evaluate the family trial](https://github.com/caldofran/solar-system/issues/16) before scaling up. Candidates for the next exhibit include the heart and circulation, breathing and digestion. Revisit the nervous system after testing the earlier exhibits.
5. Keep new disciplines, commerce and additional platforms outside the pilot. Revisit them when a concrete observation or cost justifies it. [Decide whether to publish](https://github.com/caldofran/solar-system/issues/24) after the wider pilot.

## Keeping the plan useful

GitHub tracks owners, dependencies, progress and test evidence. Close issues against their acceptance checks. Update this document when the intended outcome or sequence changes. Record any change to the beta scope against its [requirements](product-requirements.md). Use anonymous findings in the public repository.
