# Pliegue · Two-room entrance prototype

Run `npm run dev` from the repository root and visit [the prototype](index.html) at `/docs/product/entrance/pliegue/`. For a tablet on a trusted local network, run `npm run dev -- --host` and append that path to the printed network address. The production web build opens directly into Órbita. The separate [native implementation](../../../native.md#first-flight) opens the museum.

The [entrance comparison](../README.md) led to [touchable dioramas](https://github.com/caldofran/Whymu/issues/1#issuecomment-8160281736) and [Pliegue with a mixed visual style](https://github.com/caldofran/Whymu/issues/2#issuecomment-8160281748). This is the first prototype for [#3](https://github.com/caldofran/Whymu/issues/3).

## Walk through the museum

1. Choose Vega or Leo at the top. Each fictional explorer has separate controls and viewing angles in memory. Reloading clears both. No accounts or progress stores are connected.
2. Tap a tabletop model or its name. Each button uses a still view rendered from the corresponding 3D geometry. In a room choose **Maqueta / Diorama** to turn the model. Tap **Museo / Museum** or press Escape to return. Focus goes back to the same exhibit.
3. Switch between EN and ES mid-visit. Change explorer, then switch back. Try the other room with **Guía / Guide** off. The hint is still available.
4. Tap Pliegue at the entrance. Watch the six-second transformation, then try **Papel y vuelta / Paper and back** to replay it. Move the slider to pause at any fold. **Pájaro / Bird** and **Hoja / Sheet** jump to the ends. Drag the model to rotate it. The left and right arrows rotate it when the slider is unfocused and adjust the fold when focused. Close the dialog with its button or Escape.

The [3D bird](bird.js) uses original folded meshes with paper textures, two shoulder rivets, three pleats per wing and articulated head, crest, beak and feet. The Paper clip tucks the bird into a turning packet. Four flaps and eight corners open to reveal a square with the Whymu W. The bird and packet exchange scale during the turn. This is a stylized transformation. A physical origami pattern would need separate design and validation.

## Reactions to discoveries

The [player](guide.js) greets the visitor, then pauses between glances. In a room Pliegue waits beside the controls and leaves the viewing area clear. Each [discovery](rooms.js) triggers once per explorer until **Restablecer / Reset** clears the current activity. **Repetir gesto / Replay gesture** plays it again. The thresholds are positions on the prototype sliders.

| Activity | First action | Reaction |
| --- | --- | --- |
| Órbita, either view | Move the light to 65 or higher | Pliegue looks from side to side and raises each wing. Look for the shadow. |
| Anatomy, Explore | Zoom to 50 or higher | Pliegue leans in for a closer look. Try bending the elbow in the diorama. |
| Anatomy, Diorama | Bend the arm to 70 or higher | Pliegue flexes the tip of one wing twice. Look for the part that turns around the pin. |

Switching languages preserves the discovery. Hiding the guide keeps the prompts and hints available. Hiding the tab stops playback. System reduced motion presents still poses and keeps the manual fold control available.

## Exhibit previews

Keep the question, action, reset, hint and type of representation in predictable places. Reserve folded paper for the museum signs and guide. Choose the surface and lighting of each exhibit for the observation the child wants to make. Keep decorative objects out of the observation area. Mark differences in scale, timing, material and movement where the child can see them.

- **Órbita.** Move the light, then switch from the paper diorama to Explore. The light stays at the same setting. This uses the existing [world renderer](../../../../src/worlds.ts) with a studio light. Sizes, positions and illumination are illustrative. Turning the globes inspects surfaces. It does not advance a simulation.
- **Anatomy.** Bend the model, then examine the still illustration. Zooming an illustration tests the layout only. Before testing transfer of learning, replace it with a reviewed anatomical model that preserves the elbow angle and viewing direction.

## Verification and first visit

Run `node docs/product/entrance/pliegue/visit.mjs` with Vite serving on port 5173. The Chrome iPad touch profile checks 32 round trips across two languages, orientations, guide states and motion settings. It also checks keyboard return, the paper cycle, manual folding, discovery prompts, replay and explorer isolation. The test can also open a standalone copy using `VISIT_URL`.

The Chrome checks exercise a control on every touch visit. Four further keyboard-only visits cover both rooms in both languages with reduced motion and the guide hidden. They check visible focus, the arrow keys, the return button, Escape and focus restoration. A separate XCUITest walkthrough in Safari on the iPad Air 11-inch (M4) simulator with iPadOS 27.3 opened both rooms and returned in Spanish and English. It moved the light, replayed the gesture and selected Hop, Paper and back, Sheet and Bird in the guide dialog.

The [M1 navigation check](../../product-requirements.md#acceptance-checks) on a physical iPad and the first-time visitor observation are pending. Use the [bilingual visit sheet](first-visit.md) to record the outcome for #3.

## Credits

The mechanical toys and logo come from [Taller](../taller/README.md). The [Earth](../../../../public/maps/earth_daymap.jpg), [cloud](../../../../public/maps/earth_clouds.jpg) and [Moon](../../../../public/maps/moon.jpg) maps come from [Solar System Scope](https://www.solarsystemscope.com/textures/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The renderer adjusts lighting and color. The [arm illustration](arm.webp) is unvalidated concept art generated with OpenAI's built-in image tool and encoded as WebP.

### Arm illustration prompt

A single polished educational 3D render asset for an interactive children's science museum exhibit about how the human elbow bends. Clean 3D scientific visualization, isolated on absolutely uniform pale cool mist blue studio background #e4eff4. Horizontal 3:2 landscape composition, no text, no borders, no logos, no labels. The complete isolated anatomical teaching model of ONE bent right human arm seen side-on from the lateral side in a biceps flex pose. Orient it exactly this way: rounded deltoid at far LEFT edge of the object near bottom left of the picture, upper arm extends horizontally towards an elbow on LOWER RIGHT, forearm rises from that elbow vertically and slightly toward left, with a lightly closed human hand at the very top right, knuckles towards upper left. Keep the entire shoulder, elbow and fingers visible with comfortable margins. The object occupies 85% of the width and 80% of the height of the canvas. A high-end realistic molded anatomical muscle model, natural proportions, showing the rounded bicep and tricep, muscle groups in differentiated shades of muted terra cotta-red with fine directional muscle fibers, ivory tendons and ivory joint surfaces, hand with realistic cream tendons. Soft natural ambient occlusion, soft key light upper left. Carefully sculpted like a professional natural history museum teaching model. Realistic material detail but absolutely clean, matte, friendly and safe for a general audience. No wounds, no blood, no wet surfaces, no skin tearing, no horror, no veins or nerves, no body or head, no support stand, no base, no props, no paper, no cartoons or diagrams, no arrows.
