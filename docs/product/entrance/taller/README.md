# Taller · Identity and 3D study

Run `npm run dev` from the repository root and open [the study](index.html) at `/docs/product/entrance/taller/` on the Vite server. This page is separate from the [entrance comparison](../README.md) and both clients. Whymu remains a working name.

Choose **Identidades / Identities** to apply a whole family. The selectors at the bottom mix the lettering, icon and guide independently. **Sin guía / No guide** removes only the character. Look at the icon at 76 CSS pixels and compare the lettering at the top left.

| Family | What links the three pieces | What to check with families |
| --- | --- | --- |
| [Chispa](chispa.webp) | The star over the W becomes the guide. | Does the heavier lettering help early readers recognise the name? |
| [Pliegue](pliegue.webp) | Folded strips link the lettering, the winged W and the kingfisher. | Can children read the folded h and m at small sizes? |
| [Lupa](lupa.webp) | A lens connects the loop of the y, the search icon and the wind-up toy. | Could the icon be mistaken for a search tool? |

Start with Pliegue. Its folded wings echo the paper models in both rooms. Compare the Chispa wordmark with the Pliegue icon and guide if letter shapes slow recognition.

## Trying the materials

Drag either toy or focus it and use the arrow keys. The two turn buttons rotate both bases. The sliders move the Moon and hinge the forearm. Reset restores both starting poses. Geometry, lights and shadows are rendered with Three.js on demand. WebGL 2 is required for the dioramas. The identity sheets are available without it.

The material study uses procedural wood grain, layered plywood, flecked paper, printed colors and metallic fasteners. The grain and paper relief use generated canvas textures. The regions on the globe are hand-drawn shapes. Both toys are illustrative. No physical scale, astronomical timing, anatomical accuracy or muscle deformation is implied. Their visibility and rotation are design tests. They do not change the educational catalogue.

[Geometry and hinges](dioramas.js) · [Procedural materials](materials.js) · [Rendering and inputs](study.js)

## Credits and scope

The three identity sheets are concept images made with the built-in OpenAI image generation tool and encoded as WebP. The [prompts](prompts.md) document each concept. The logo, icon and guide use separate viewports into each sheet. Final lettering and icon artwork would need vector masters and a rights review. All 3D shapes and textures were authored for this study. Rendering uses the project's Three.js dependency under its MIT license. Type is supplied by the device.

Checked in Chrome with a touch profile at 1180 × 820 and 820 × 1180. Physical iPad performance, child comprehension and native integration remain untested.
