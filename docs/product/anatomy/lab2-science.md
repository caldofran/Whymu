# AnatomyLab 2.0 · Scientific pre-review

**29 December 2026 · Independent AI desk review · Ages 7–10.** The model supports a guided comparison of the heart and chest wall. It cannot demonstrate a complete circulation, breathing or muscle action. Specialist review and observation with children remain open. This review used the [body study](body-study.md) browser images and native source files. It included no device test.

## What the comparison can teach

**¿Dónde está el corazón?** Está cerca del centro del pecho, detrás del esternón y entre los pulmones. Aquí se ven las ramas de los bronquios. Falta el tejido pulmonar que las rodea.

**Where is the heart?** It sits near the middle of the chest, behind the breastbone and between the lungs. You can see the branching airways here. The lung tissue around them is missing.

See the [adult chest CT study](https://pubmed.ncbi.nlm.nih.gov/23380086/), [NHLBI heart anatomy](https://www.nhlbi.nih.gov/health/heart/anatomy) and [NCI lung and airway anatomy](https://training.seer.cancer.gov/anatomy/respiratory/passages/bronchi.html).

The [comparison](../../../Apps/iOS/AnatomyLab2/AtlasState.swift) hides the whole skeleton. The heart is already partly visible. Four front-to-back rays through the [packaged mesh](../../../Apps/iOS/AnatomyLab2/Atlas.usdz) confirmed this. In model metres, casting along −Z at (X, Y) = (0, 1.22), (0.035, 1.22) and (0.060, 1.225) hit sternum, cartilage and rib respectively before heart. At (0.050, 1.24) the ray reached heart through a gap. These samples check depth order only.

## Which labels need care?

I checked both languages in the [manifest](../../../Apps/iOS/AnatomyLab2/Atlas.json) against the [BodyParts3D 4.0 archive](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/data-7.html) and its [element index](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_element_parts.txt). All 1,847 distinct IDs resolve. All 1,836 nonempty OBJ names matched an index entry after case folding. Eleven headers lacked a name. All 37 USD meshes matched their manifest vertex and triangle counts.

| Group | Finding and teaching limit |
| --- | --- |
| Heart | FJ2428 represents ventricular wall. FJ2438 and FJ2439 represent atrial walls. The label “Corazón · paredes / Heart walls” reflects this. Valve leaflets are absent. Avoid counting chambers from these pieces. |
| Blood vessels | Seven pulmonary vein elements, including FJ2925 and FJ3040, are absent. Red and blue distinguish vessel groups. The [pulmonary arteries carry oxygen-poor blood and pulmonary veins return oxygen-rich blood](https://www.nhlbi.nih.gov/health/heart/blood-flow). Avoid tracing a circuit or inferring oxygen from colour. |
| Skeleton | The layer includes 24 ribs, 14 costal cartilage elements indexed as pairs 1–7 and 28 permanent teeth. These are counts in [one adult male model](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/README_e.html). A single name can select both sides. |
| Muscles | The pectoral selection excludes the clavicular parts FJ1447 and FJ1447M. They appear in “Otros músculos / Other muscles” with the quadriceps and parts of the calf. The upper limb group includes muscles around the shoulder blade. Treat these selections as examples. |
| Digestive organs | Liver segment II (FJ2818) is absent. The colon shows ascending, transverse and descending sections. Gaps and seams cannot establish where digestion begins or ends. |

Before a family trial, have an anatomist inspect the simplified chest, abdominal seams and vessel endpoints from several angles. Check the [bilingual prompts](../../../Apps/iOS/AnatomyLab2/AtlasExplorer.swift) with an educator. After restoring the skeleton, ask children to point to the heart and explain what surrounds the branching airways. Record any impression of an empty chest or blue blood.
