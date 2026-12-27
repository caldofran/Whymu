# Órbita technical guide

This guide covers the web app. Use the [native guide](native.md) for iPhone, iPad and shared content exports.

Follow the [README](../README.md#getting-started) to set up your environment. Use the [task index](../AGENTS.md#before-editing) to find the section for your change. File paths in this guide are relative to the repository root.

## Interface and state

`index.html` defines the fixed page structure. [main.ts](../src/main.ts) connects the DOM to the clock, cards, dialogs and scene. The `page` state distinguishes the overview, a destination, an astronomical event and an ISS milestone. Dialogs overlay the current view so a child can open a mission and return to exploring.

- **Clock.** In live mode, `frame` uses `Date.now()`. In simulation mode, `time` advances in milliseconds according to `playing`, `rate` and elapsed time. Use `travel(ms)` to jump to a date and pause within the 1900–2100 range. Pass the same `time` to the scene and panels. Reserve animation time for decorative effects so the planets stop when the clock pauses.
- **Controls.** For a fixed button, check `index.html`, its handler in `main.ts` and `src/style.css`. Import the Lucide icon and register it in `icons`. Both `openModal` and `inspect` replace the contents of their panels. Reattach handlers to newly rendered buttons and preserve keyboard focus between steps.
- **Languages.** [language.ts](../src/language.ts) manages `lang`, `t(es, en)`, locale formatting, the header and help text. [education.ts](../src/education.ts) selects cards, questions and events. `changeLanguage` redraws the view. Check the active dialog, ARIA labels and scene labels too. The app saves the language in `localStorage` when available.
- **Input.** Keyboard shortcuts live in `window.onkeydown`. [scene.ts](../src/scene.ts) handles gestures and object selection. When a dialog opens, keyboard input should stay inside it. Lifting a finger after a drag or pinch should leave the selection unchanged.

## Missions

### Add a question to an adventure

1. Add an object to `bilingualMissions` in [content.ts](../src/content.ts). Choose three distinct IDs. `Mission.options` accepts the bodies in `Id` and the ISS. To use the asteroid belt (`Belt`) as an answer, extend the type first. The answer must be one of the options. Both languages share the same choices, order and answer.
2. Write a hint that points to a useful fact card or event. Add an explanation that teaches something when the player gets the answer right. You can paste this bilingual example into the array.

```ts
{
  topic: 'detective',
  options: ['Earth', 'Mars', 'Venus'],
  answer: 'Venus',
  es: {
    question: 'Mi año dura más de 200 días terrestres y menos de 300. ¿Qué planeta soy?',
    hint: 'Busca «Una vuelta» en las tres fichas.',
    explanation: 'Venus tarda unos 225 días terrestres en dar una vuelta al Sol.',
  },
  en: {
    question: 'My year lasts more than 200 Earth days but fewer than 300. Which planet am I?',
    hint: 'Look for “One orbit” on all three cards.',
    explanation: 'Venus takes about 225 Earth days to go around the Sun.',
  },
},
```

3. Update the counts in [Play together](../README.md#play-together) and [content.test.mjs](../tests/content.test.mjs). That test also checks the order of answers in Grand tour and the ISS missions. For station questions, check the ISS walkthrough and the question counts in dialog titles in [ui.mjs](../tests/ui.mjs).
4. Pick a wrong answer, switch languages, return to the adventure selector and reopen the same adventure. Check that the question stays the same, the wrong choice stays disabled and the hint appears in the new language. Finish and replay the adventure. The other adventures should retain their progress.

### Add an adventure

`questionsFor` in `main.ts` selects the questions. Questions without a `topic` belong to `classic`. Questions with the `ISS` topic appear in both `classic` and the station’s own quiz. The two track progress independently. Each other adventure has its own `topic`.

To add a group, extend `Mission.topic`, add a card to `missionPacks` and initialize an entry in `missionProgress`. Use the same ID in the questions, the `[data-pack]` styles and the groups covered by the tests. Check the grid in portrait and landscape. Progress lives in memory until the page reloads.

## Celestial bodies and the 3D scene

To update a fact card, edit `info` and `englishInfo` in `src/content.ts`. Both languages use the same internal IDs. `Destination` includes two special cases, `Belt` and `ISS`. Each has its own card and visual representation outside the astronomical calculations for `Id`.

When adding a body with an orbit, work through these layers in order.

1. **Physical data.** In [astro.ts](../src/astro.ts), review `Id`, the lists of bodies and `parent`. Implement the vector in `positions`, the state that `orbitalState` supplies to `orbit` and the rotation angle in `spin`. The code handles Earth’s Moon separately from Jupiter’s four Galilean moons. Before adding another family of moons, check which ephemerides and physical parameters are available.
2. **Coordinates.** `orbitalState` returns J2000 equatorial (EQJ) position and velocity in astronomical units (AU) and AU/day, plus the gravitational parameter `gm` in AU³/day². `orbit` rotates that state into the ecliptic frame. The vectors from `positions` are already in the J2000 mean ecliptic frame, in AU relative to the parent body. `scene.draw` maps `[x, y, z]` to `[x, z, -y]` and adds the planet’s position to each moon’s position. Doing this in `astro.ts` as well would offset the moon twice. `spin` returns radians.
3. **View.** Adjust `radii`, `route` and `au` in `scene.ts`. Keep proportional distances and the compressed map distinct. Check focus, camera movement, selection and labels. Verify that fact cards and missions still work without WebGL 2.
4. **Appearance.** [worlds.ts](../src/worlds.ts) builds surfaces using `appearance` and `makeWorld`. Reuse geometries and textures, especially in the render loop. When you add a map to `public/maps/`, check the thumbnail generated by `chip` in `main.ts`. Include the source and license in the README and update the in-app credits.
5. **Catalog and tests.** Review `all`, `renderBody` and the groups in the Objects menu. The `planets` array includes Pluto. The menu takes the first eight entries and lists Pluto separately. [astro.test.mjs](../tests/astro.test.mjs) checks the order, parent relationships, axes, rotation and orbit closure. Extend those checks to cover the new body and update the card count in [content.test.mjs](../tests/content.test.mjs).

## Events

### Add an astronomical event

Insert the verified instant and its source into `events` in `src/astro.ts`. Keep the entries in chronological order and specify UTC explicitly, as in `Date.parse('2026-08-12T17:46:00Z')`. The browser displays local time. Check the Spanish name and description and add the English entry to `englishEventText` in `src/education.ts`.

The translation key is the **UTC date** in `YYYY-MM-DD` format. A missing key leaves Spanish text in the English view. Two events on the same UTC day would share a translation and might share a diagram. If you need both events, introduce a unique identifier for translations and diagrams and test it in both languages.

- [eventView.ts](../src/eventView.ts) generates the accessible SVG for the selected instant. Check `annularDates`, `lunarTypes` and the date-specific exceptions. A partial solar eclipse would need its own illustration. The diagram stays fixed as the clock advances.
- `eventBodies` and `align` in `scene.ts` control the moving 3D view. The current transit depicts Mercury and the conjunction depicts Jupiter and Saturn. For other bodies, adapt the camera, text and ephemeris checks in `tests/astro.test.mjs`.
- Tests require strictly increasing timestamps. Eclipse and transit times must be less than two minutes from the calculated peak. In each language, open the event, check the diagram and time, advance the clock and select **Return to this moment**.

### Add an ISS milestone

Add `time`, both translations and the source to `milestoneText` in `src/education.ts`. The view uses the modern station model with a note about its history. Open the milestone and verify the date jump, **Return to this moment** and **Track the ISS now**.

## Space station

The tracker uses two clocks. `refreshISS` checks for fresh orbital data using real time. `stationFrame(time)` uses the instant the child is exploring. This lets the user pause or rewind without triggering a download on every frame.

- [iss.ts](../src/iss.ts) validates orbital elements from CelesTrak and the backup provider, manages the cache and calculates positions with SGP4. Preserve the request intervals and deduplication logic. The [validity window](../README.md#track-the-international-space-station) is measured from the reference time of the orbital data.
- [stationPanel.ts](../src/stationPanel.ts) and [stationScene.ts](../src/stationScene.ts) share position and track data. `IssFix` expresses latitude and longitude in degrees, altitude in km and speed in km/h. The panel uses `src/cities.json` for local geographic references. [stationModel.ts](../src/stationModel.ts) builds the 3D model.
- Hide the station before `ISS_LAUNCH_MS`. Keep the demo label visible outside the validity window. When updating `bundledOrbit`, check the fixed date and expected coordinates in [iss.test.mjs](../tests/iss.test.mjs) and `tests/ui.mjs`. Test offline use, expired data and reconnection while the clock is paused.

## Testing and deployment

From the repository root, run `npm test` for the Node test suite and `npm run build` to check types and generate `dist/`. To isolate a failure, run a single file with a command such as `node --experimental-strip-types --test tests/content.test.mjs`. The Node tests import TypeScript source files directly, without Vite’s module resolution.

To test the production build, run `npm run preview -- --port 4173 --strictPort` in one terminal. With Chrome installed, run the following commands in another terminal. Skip the WebKit installation step if Playwright already has the browser installed.

```sh
ORBITA_URL=http://localhost:4173/ npm run test:ui
npx playwright install webkit
BROWSER=webkit ORBITA_URL=http://localhost:4173/ npm run test:ui
```

- If you already have a server running, set `ORBITA_URL` to its address. Rebuild after changes if it serves `dist/`. Without that variable, the tests expect the development server on port 5173.
- `tests/ui.mjs` fixes the clock, uses UTC and blocks external requests. To verify a live provider, open the ISS view outside the test, inspect the network response and check the displayed reference time. The automated test cannot confirm a fresh download.
- Check the changed flow in Spanish and English. Chrome tests drag and pinch gestures through the Chrome DevTools Protocol. WebKit tests touch taps. To verify Safari on a physical device, follow [Open on an iPad](../README.md#open-on-an-ipad).
- The site assumes it will run at the root of a domain. To serve it under a subpath, review Vite’s `base` setting and image paths, especially `/maps/` in `chip`. Open the build under that subpath and check thumbnails and textures. Pushing code to GitHub and deploying the site are separate operations.
