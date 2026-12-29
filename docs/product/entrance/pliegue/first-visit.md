# First visit · Primera visita

[#3 · Test the entrance](https://github.com/caldofran/Whymu/issues/3) · [Prototype](README.md) · [M1 acceptance check](../../product-requirements.md#acceptance-checks)

**Deferred after closing #3.** The automated walkthrough passed on Vite and standalone HTML in Chrome with an iPad profile. The [Safari simulator walkthrough](README.md#verification-and-first-visit) covered both rooms. Neither run included a first-time visitor or physical hardware.

## Set up the visit

Use Safari on a physical 10th-generation iPad. Connect the Mac and iPad to the same trusted network. Run `npm run dev -- --host` in the project root on the Mac. Append `/docs/product/entrance/pliegue/` to Vite’s network origin on the iPad. Verify the two models appear. Reload to clear the sample profiles. Stop the server with Ctrl+C after the visit.

## Observe before demonstrating

Choose the visitor’s language. Offer one prompt at a time. Leave the controls unexplained and allow time to explore. Only the first attempt is an unaided first visit. The tester can complete the other language and input checks separately.

| Español | English |
| --- | --- |
| ¿Puedes encontrar el brazo? | Can you find the arm? |
| Enséñame algo que puedas cambiar. | Show me something you can change. |
| ¿Puedes volver al museo y encontrar la Luna? | Can you go back to the museum and find the Moon? |
| ¿Qué ha cambiado? | What changed? |

Watch the first touch, attempts to rotate the entrance model, wrong turns, the route back and whether Pliegue draws attention away from the task. If a hint is needed, note where. A first drag is a reason to check intent. If it blocks entry, try a separate entry button beside a rotating model and repeat the same task. If the guide distracts, try the same visit with it hidden. Change one thing at a time.

## Check M1 on hardware

For each row, visit both rooms. Move the light in Órbita and zoom the arm in Anatomy. Return after each change. Confirm the selected room regains focus and the other room opens directly. A tutorial or guide interaction must never be required.

| Check | ES | EN |
| --- | --- | --- |
| Touch the object in portrait and its label in landscape. Use Museo / Museum to return. | Pending | Pending |
| Use Tab, Enter and arrow keys. Check visible focus. Return with the button and with Escape. | Pending | Pending |
| Enable reduced motion. Check the still paper pose. Hide the guide and repeat the visit with hints available. | Pending | Pending |

Restore the original device preferences. Keep the [prototype limits](README.md#exhibit-previews) in mind. The arm image cannot preserve a toy elbow angle. Switching profiles exercises temporary state. This visit cannot establish persistence, anatomy accuracy or native 3D performance.

## Record the follow-up

Follow the [family privacy guidance](../../product-requirements.md#family-trial). Keep raw notes private. Exclude names, identifiable quotes, recordings, screenshots of people and account details. Publish only the following summary.

| Field | Record after the visit |
| --- | --- |
| Build and task | Prototype revision, input, language, orientation and anonymous task |
| Observation | First action, any wrong turn or difficulty and help needed. Record a clear route if no difficulty was observed. |
| Decision | Keep the design or describe one change and why |
| Repeat | Outcome of the same task, any help still needed and remaining M1 checks |
