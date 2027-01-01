# Whymu · The Museum of Why

**El museo de los porqués**

A science museum where you can touch everything.

**Next interface.** [Laboratorio](../design/README.md) is the selected design direction. Home, Topics and My findings provide access to the models and guided investigations. Pliegue can explain what changes as a child manipulates an object. The museum and passport below describe the current build. See the [decision record](../design/decisions.md) for what carries forward.

The [native review build](../native.md) connects Órbita, a layered 3D body with a right-arm study and a shared passport through the museum entrance. The browser opens directly in Órbita. Follow the [roadmap](roadmap.md) for milestones and decisions.

**Immediate priority.** Test [three guided Órbita lessons](roadmap.md#order-of-work) in the native iPad app, beginning with day and night. A child should be able to change one thing and demonstrate the result. Use that evidence to guide the next lessons and the wider Laboratorio transition.

## A visit to Whymu

A child asks, “What moves when I bend my arm?” They open Anatomy, turn a model and drag its forearm. They hide the surface and try again. A sibling asks them to stop halfway and predict what will change next. They take turns explaining what they saw.

Another day they enter Órbita from the same screen. They move the clock, follow the Moon and try to recreate an eclipse. A guided challenge is available whenever they want a starting point. Either visit can end with a new question.

**Our first sign of success is a child who returns by choice to investigate a question and can show someone else what they discovered.** We will look for that at home before investing in a larger catalogue.

## Who we design for

- Children aged 7 to 10 sharing an iPad. A beginning reader should be able to start by touching a model. A confident reader should be able to dig deeper in the same scene.
- Families who explore together. An adult can ask a question or help compare observations without preparing a lesson.
- Returning explorers whose interests change. Keep progress separate by profile. Allow a child to explore astronomy in depth and start anatomy from the beginning.

## Product decisions

| Decision | Consequence for the first releases |
| --- | --- |
| iPad first | Design for hands on a 10th-generation iPad. Preserve pointer, keyboard and accessibility support. Test on hardware as well as in the simulator. |
| Two rooms first | Keep Órbita as the astronomy room. Build Anatomy around one convincing movement before commissioning a full body. |
| Freedom to explore | Make the model usable on entry. Offer optional tours, hints and challenges. Let the child leave a challenge and return to the same experiment. |
| Spanish and English | Give both languages the same interactions, explanations, narration and accessible labels. Changing language keeps the current discovery. |
| Trustworthy science | Explain visual simplifications. Record sources and review models, animations and text together. |
| Local family use | Keep profiles and essential exploration on the device. Retain the existing optional sync and explain when fresh ISS data needs a connection. No account or tracking required for the pilot. |
| Family validation before sales | Test usefulness and replay at home first. A free introduction with one-time room purchases is a hypothesis. Pricing and release remain open. |

## Boundaries

Keep the existing web and iPhone experiences working. New museum work targets iPad. The web sources still supply shared educational data. A Mac experience or an iPhone companion can be reconsidered later. Vision Pro is outside the plan.

A guide character, a walkable museum and an Apple Pencil notebook are ideas to test. No child should need to use any of them to reach a room. Earth, prehistory, microscopic life, nature, physics, chemistry and engineering are candidates for future rooms. Their order depends on what families ask to explore next.

## How to use this plan

- [Learning principles](educational-principles.md) describe how an interaction becomes a learning experience.
- [Family beta requirements](product-requirements.md) define what must work before the first two-room trial.
- [Roadmap](roadmap.md) connects each decision to its GitHub milestone. Versions on the roadmap are planning milestones until released.
