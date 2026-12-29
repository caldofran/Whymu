# Anatomy · Choosing the first arm

[Issue #4](https://github.com/caldofran/Whymu/issues/4) · [Roadmap](../roadmap.md) · [A1 and A2](../product-requirements.md#acceptance-checks)

For the implemented prototype, see [AnatomyLab · RealityKit conversion and verification](realitykit.md).

For the independent head-to-foot app, see [AnatomyLab 2.0](lab2.md), the [feasibility study](body-study.md) and [Apple APIs for the moving arm](apple-apis.md).

**Decision · 28 December 2026.** Use a right-arm subset from the official BodyParts3D 4.0 IS-A download for the isolated [RealityKit study](https://github.com/caldofran/Whymu/issues/5). Budget for asset licences at this stage is **USD 0**. Eight pieces let us test selection and visibility. Keep their common coordinates. A shoulder-to-hand model and a full-body purchase can wait.

If the muscle geometry or device budget fails, start with the three bone files from the same sample. If the source itself cannot be used, the [Whymu hinged arm](../entrance/taller/dioramas.js) still supports a navigation or control test. Neither fallback completes the three-layer anatomy check. The [arm illustration](../entrance/pliegue/README.md#credits) is concept art.

## Alternatives

Prices in USD as displayed on the review date. Only the LSDB sample was inspected locally. The other descriptions are supplier claims. No purchases, subscriptions or vendor commitments.

| Source and cost | Coverage and separation | Formats and movement | Decision |
| --- | --- | --- | --- |
| [BodyParts3D 4.0](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/README_e.html), free | Right humerus, radius, ulna and five separately named muscle heads. The skin entry covers the body. | Highly reduced Wavefront OBJ meshes. No animation rig. | Use the small subset for selection. Prepare a surface separately. |
| [Z-Anatomy human atlas](https://github.com/Z-Anatomy/Unity-app_Z-Anatomy), free | Human atlas. Check the exact bone, muscle and skin boundaries in the chosen export before switching. | Blender and FBX. Usable elbow rig unconfirmed. | Reserve option if more detail is needed. Audit the component credits and ShareAlike obligations first. |
| [Rigged Human Arm Anatomy](https://www.cgtrader.com/3d-models/character/human-anatomy/rigged-human-arm-anatomy), $150 | Shoulder through hand, labelled bones, muscles, vessels and nerves. Object or material names alone do not guarantee independent meshes. Separate skin unconfirmed. | BLEND, FBX and OBJ. Seller advertises an arm and hand rig and reports plug-ins. Verify deformation in an exported sample. | Reconsider only if building an elbow rig becomes expensive. Confirm the layer boundaries, plug-ins and permitted packaging before paying. |
| Zygote [muscular system](https://www.zygote.com/poly-models/3d-male-systems/3d-male-muscular-system) $6,560 and [skeleton](https://www.zygote.com/poly-models/3d-male-systems/3d-male-skeleton) $4,260 | Compatible full systems. Individual muscles and bones are grouped for selection. Skin outside this pair. | OBJ, 3ds Max, Cinema 4D and Maya. Both listed as unrigged. | $10,820 combined catalogue price. The real-time software licence needs a separate quote. Ask for the arm only if revisiting. |

## Inspect the sample

Download [isa_BP3D_4.0_obj_99.zip](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_BP3D_4.0_obj_99.zip) from the [LSDB archive](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/) outside the repository. Use the IS-A release. The PART-OF archive lacks the separate heads selected here. The [element index](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_element_parts.txt) maps FMA concepts to the file IDs. Run the [offline inspector](inspect_arm.py) from the project root with Python 3 and the path to the ZIP.

```sh
python3 docs/product/anatomy/inspect_arm.py "$HOME/Downloads/isa_BP3D_4.0_obj_99.zip"
```

The reviewed ZIP is 142,717,267 bytes. SHA-256 `ac7d9ab0b3d75b4c75445f0f39e3782f309bbb321d2191f449773107ae504793`. Compare the printed digest before reusing these results. The archive URL points to the latest version.

The inspector reads the nine OBJ files directly from the archive and checks IDs, vertex coordinates, triangle indices and normal references. The eight files in the arm sample total **975,573 bytes**, 9,316 vertex records and 13,598 triangles before conversion. These figures describe the source files. Measure the final asset and memory on device in [#7](https://github.com/caldofran/Whymu/issues/7).

| Stable ID | FMA concept | File | Triangles |
| --- | --- | --- | ---: |
| `arm.right.humerus` | FMA23130 | FJ3368 | 3,784 |
| `arm.right.radius` | FMA23464 | FJ3349 | 672 |
| `arm.right.ulna` | FMA23467 | FJ3391 | 834 |
| `arm.right.biceps.short` | FMA37684 | FJ1512 | 1,856 |
| `arm.right.biceps.long` | FMA37686 | FJ1478 | 1,426 |
| `arm.right.triceps.medial` | FMA37695 | FJ1480 | 832 |
| `arm.right.triceps.lateral` | FMA37697 | FJ1477 | 2,606 |
| `arm.right.triceps.long` | FMA37699 | FJ1479 | 1,588 |

### Findings for #5 and #6

1. **Selection.** All eight files reuse `grp1` and `mtl1`. Bind IDs before merging or converting. Preserve alignment with one shared transform from millimetres. Use one selectable group per muscle and retain its individual heads. Check collision shapes when hiding a layer.
2. **Geometry.** Counting identical XYZ positions together gives one connected component per bone. The five muscle meshes have 13 additional small components in total, each with three or six distinct positions. Inspect them before generating collision geometry. Keep the originals intact and document any removals. The meshes have normals and lack texture coordinates. The inspection viewer uses illustrative colours.
3. **Surface.** Exclude FMA7163 / FJ2810. Its 203,382 triangles span 1,719.5 mm vertically across the body. Prepare an aligned arm segment or a clearly labelled temporary envelope for the surface control. Do not mark A1 complete until this layer is independently selectable.
4. **Motion.** These files have no joint hierarchy, animation or skin weights. The sample omits other anatomy, including the shoulder girdle, hand and forearm muscles. The [elbow demonstration](elbow.md) adds a procedural hinge and records which assumptions still require specialist review.

The bilingual Three.js inspection viewer was tested offline in Chrome with an iPad touch profile in portrait and landscape. It shows the combined sample, bone and muscle layers and five structure groups. [AnatomyLab](realitykit.md) adds native selection on the geometry and an illustrative surface. Physical iPad testing and scientific review remain open.

## Permissions by use

- **BodyParts3D.** The [archive terms](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) allow subsets and derivatives. Its [licence clarification](https://dbarchive.biosciencedbc.jp/update_histories/180) confirms CC BY 4.0 for downloads from this archive despite older Japanese ShareAlike headers. Use this exact archive. Check the licence independently for mirrors, other releases or third-party adaptations.
- **Z-Anatomy.** The project points to [component terms and credits](https://docs.google.com/document/d/1peWW_7IiVgTTAwcI_auv38YSJ6qGWRuTMxzzhkRpXIk/edit?tab=t.0). Where [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) applies, commercial sharing and modification are possible with attribution, licence link, change notice, ShareAlike for distributed adaptations and no additional restrictions. Check each contributor, adapted mesh and distribution channel before incorporating any file. This candidate is outside the selected sample.
- **CGTrader.** The listing uses Royalty Free, No AI. [Terms, definition of Incorporated Product and §§21A–B](https://www.cgtrader.com/pages/terms-and-conditions) allow modification and commercial use within an incorporated product subject to extraction safeguards. No standalone redistribution or machine learning use. Keep the source, conversion and textures out of public Git, downloadable demos and plain asset endpoints. No general credit line identified in those sections. Retain the seller, item ID 7499189 and purchase terms. Confirm attribution and whether the intended offline packaging satisfies the terms with the seller and marketplace.
- **Zygote.** The [licensing FAQ, questions 4–5](https://www.zygote.com/help) distinguishes the rights to edit from permission to redistribute modified 3D assets. Require written terms for interactive distribution, protection against extraction, credits and any subscription or royalty. A catalogue purchase alone does not establish those rights.

### Credit and release checks for the selected sample

> BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International

[Original data](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Whymu selected eight right-arm meshes, converted them for the viewer and applied illustrative colours. No scientific endorsement is implied.

| Proposed use | Condition and owner |
| --- | --- |
| Inspect locally, extract the subset, convert to USD, colour, simplify or add a rig | [CC BY 4.0 §§2–3](https://creativecommons.org/licenses/by/4.0/legalcode.en) permit adaptation. Engineering keeps the source IDs and records each actual change. |
| Share a preview or publish the open subset in Git | Include the credit, source, licence and changes with the files. Preserve supplied notices, disclaimers and prior change history. Identify third-party assets separately from the project code. |
| Bundle offline for family testing, TestFlight or commercial distribution | Commercial reuse is permitted under the licence. Show credits in the app. Before distribution the release owner checks the actual EULA, packaging and DRM against §2(a)(5)(B). Preserve recipients’ rights to the CC material. If uncertain, hold that channel and consult the licensor or legal reviewer. |
| Buy an alternative or pay for external work | The project owner must approve a quote covering asset fees, any recurring costs, conversion, rigging and scientific review. Obtain written clarification of vendor-specific restrictions before purchase. No budget for these services has been agreed. |

Keep downloaded archives and vendor material outside the repository. Recheck the selected file and terms if the archive changes. Include the release decision in [#21](https://github.com/caldofran/Whymu/issues/21).
