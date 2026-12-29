# Whymu entrance study

**Decision for the prototype.** Use Taller with touchable dioramas and Pliegue as an optional guide. Start with the [two-room prototype](pliegue/README.md) for the [first visit](pliegue/first-visit.md). The comparisons below explain how we chose the route and visual identity.

The [Taller follow-up](taller/README.md) compares Chispa, Pliegue and Lupa. Keep Pliegue’s folded blue lettering, yellow icon with a winged W and blue and orange kingfisher. Use the same question, action, reset, hint and return controls across rooms. Paper, layered wood and brass belong to the guide and dioramas. Choose materials for each scientific observation and identify illustrative or out-of-scale views. The artwork is a concept. Final vector masters, commercial name clearance and distribution rights still need review.

[Compare the routes](https://github.com/caldofran/Whymu/issues/1) · [Explore the identity](https://github.com/caldofran/Whymu/issues/2) · [Museum plan](../vision.md)

Open [index.html](index.html) locally in a browser. The bottom strip belongs to the design review. Choose a visual direction, then switch between the three routes. **Guía / Guide** adds a companion to the same question. **Aa+** scales museum text to 150%. The proposed commercial name is provisional.

**Try Taller with touchable dioramas and the guide off first.** A child can pick an object before reading a title. The model and label share one large target. The warm materials suggest something made by hand. The risk is that someone tries to spin a model before entering. Watch for that gesture. Compare the direct gallery if a child hesitates.

## What changes with the route?

| Route | Tap to enter either room | Return | Trade-off |
| --- | --- | --- | --- |
| Paseo / Walk | Tap a doorway, then Entrar / Enter (2). The sign skips the approach (1). | Museo / Museum (1) from either stop | Strong sense of place. Two nearby targets give different results. Both doors stay side by side in portrait, leaving less space per door. |
| Dioramas | Tap a model or its label (1). | Museo / Museum (1) | Large objects with little text. Each new room needs a distinctive object. |
| Galería / Gallery | Tap anywhere on a card (1). | Museo / Museum (1) | The question previews the visit. It also adds reading. Cards can stack as the collection grows. |

All three keep the profile in the top right. Tap its name and choose Vega or Leo (2 taps). The room stays open. EN / ES preserves the current view too. Profiles are fictional and reset on reload. Room previews stop at a question. The walk uses two illustrated viewpoints. There is no free movement, saved progress or connection to the native app.

With reduced motion, the approach cuts to the doorway instantly. The sign still allows direct entry. Dioramas and gallery always switch instantly. Tab moves focus, Enter activates the selection and Escape dismisses the profile picker or returns to the entrance. The guide adds no actions or exclusive information.

## Identity and legibility

| | Taller | Lumen |
| --- | --- | --- |
| Mark | <img src="taller.svg" width="76" alt="Taller W with a yellow star"> | <img src="lumen.svg" width="76" alt="Lumen W with a loop and a spark"> |
| Lettering and controls | Cut lettering, Georgia headings, Avenir Next labels and raised rectangular signs | Continuous line, rounded system type where available, luminous pill signs |
| Room art | Paper orrery and jointed arm on wooden plinths | Lit orrery and translucent arm on dark plinths |
| Text contrast on the entrance background | 13.0∶1 | 18.6∶1 |
| Órbita and Anatomía sign contrast | 8.0∶1 and 6.5∶1 | 15.5∶1 and 10.4∶1 |

Ratios use the solid CSS text and background colors. A dark inner focus ring and yellow outer ring separate the target from light and dark scenes. At 76 CSS pixels both icons retain the W and spark. The loop in Lumen is the smallest detail to watch at smaller sizes.

## Walkthrough record

Chrome with Playwright's iPad Pro 11 touch profile, 1180 × 820 and 820 × 1180 CSS pixels. Each orientation covered both looks, both languages, both rooms and 100% and 150% text without the guide. Each direct route had 16 visits per orientation. Walk had 32 including both approaches. All 128 scripted visits reached the intended preview and returned to the entrance. No wrong rooms or failed returns. Profile switching was checked in each route. Keyboard entry, Escape and reduced motion were checked on Walk.

The first pass pushed the comparison strip below the viewport with large English text in landscape. Scaling the illustrations down at that setting kept the labels and controls in view on the repeat pass. In portrait, cards and dioramas stack. Review the real reading distance and touch accuracy on a physical iPad.

These are scripted checks. No children participated. During a family visit, ask someone to find the arm, return, then find the Moon. Repeat in the other orientation. Record taps, wrong turns, attempts to drag, hard-to-read labels and any help needed. Repeat with the guide and change one variable at a time. Follow the [family trial privacy guidance](../product-requirements.md#family-trial).

## Mock assets

The Whymu study uses original inline SVG wordmarks, arrows and companion, two SVG app icons and fictional initials. Fonts come from the device. OpenAI image generation produced [Taller objects](taller.webp), [Taller hall](taller-hall.webp), [Lumen objects](lumen.webp) and [Lumen hall](lumen-hall.webp) from [these prompts](prompts.md). The files were encoded as WebP. These are navigation illustrations. The arms, planetary arrangements and scales have no scientific validation and must be reviewed before educational use.
