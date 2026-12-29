# AnatomyLab 2.0 on iPad

The **AnatomyLab2** scheme installs a separate SwiftUI and RealityKit app. Its Home Screen name is **AnatomyLab 2.0**. Its bundle ID ends in `.AnatomyLab2`. [Whymu](visit.md) uses the same atlas and opens the [moving right arm](realitykit.md) from it. The standalone viewer has its own launch route and saved data. The new lab keeps the language locally and starts each launch with a fresh view. It needs no account, camera or network. The optional source links open websites.

## Run the app

1. Follow [native setup](../../native.md#build-the-native-app). From the repository root, run `npm ci` and `npm run native:prepare`.
2. Open `Apps/iOS/Whymu.xcodeproj`. In the scheme menu choose **AnatomyLab2**. For a physical iPad running iPadOS 18 or later, select a team for **AnatomyLab2** under **Signing & Capabilities**. See [device setup](../../native.md#install-on-a-physical-device).
3. Select the iPad as destination and press **Run**. Once installed, open the app offline.

## Try it in both languages

| Español | English |
| --- | --- |
| Gira el cuerpo con un dedo. Separa dos dedos para ampliar. Desliza ambos para mover la vista ampliada. Prueba la pantalla completa. | Turn the body with one finger. Spread two fingers to zoom in. Slide both to move around the magnified view. Try full screen. |
| Activa músculos y vasos sanguíneos. Oculta una capa y toca de nuevo el mismo punto. | Turn on muscles and blood vessels. Hide one layer and tap the same spot again. |
| Usa **Elegir por nombre** para buscar una parte pequeña. Acércala, aíslala y vuelve a mostrar las capas. | Use **Choose by name** to find a small part. Move closer, isolate it and show the layers again. |
| Prueba **¿Dónde está el corazón?** Cambia de idioma en mitad de la comparación. Vuelve a mostrar las costillas. Al terminar, comprueba que recuperas la vista anterior. | Try **Where is the heart?** Switch languages halfway through. Show the ribs again. End the comparison and check that your earlier view returns. |

Use the left and right arrows to rotate, plus and minus to zoom, **F** to expand, **Escape** to leave full screen and **R** to reset. The list offers an alternative to precise taps. It follows visible parts, including isolation. Reset clears the selection and shows skeleton and organs again.

## Model and boundaries

The [USDZ](../../../Apps/iOS/AnatomyLab2/Atlas.usdz) is the local [study](body-study.md) model. The [manifest](../../../Apps/iOS/AnatomyLab2/Atlas.json) maps 1,847 source files to 37 selectable groups in four layers. Group IDs match mesh names under the case-sensitive parents `Bones`, `Muscles`, `Organs` and `Vessels`. Names can cover both sides or only part of a structure. The [scene](../../../Apps/iOS/AnatomyLab2/AtlasScene.swift) tests visible bounds first and then the nearest triangles. The [state](../../../Apps/iOS/AnatomyLab2/AtlasState.swift) retains the camera when comparing the chest with and without the skeleton.

This static adult model omits skin, lung tissue and other structures. Vessel colours distinguish groups. The app does not simulate blood flow, breathing or joint movement. See the [scientific pre-review](lab2-science.md) for missing parts, sources and checks before any lesson is released.

BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. [Original database](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/) · [Terms](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Whymu selected, welded, simplified, transformed, grouped and coloured the meshes, rebuilt normals and converted them to USDZ. The in-app information sheet includes attribution. Review [distribution conditions](README.md#permissions-by-use) before shipping.

## Verification

After generation, use an installed destination from `xcrun simctl list devices available`.

```sh
xcrun usdchecker --arkit Apps/iOS/AnatomyLab2/Atlas.usdz
xcodebuild test -project Apps/iOS/Whymu.xcodeproj -scheme AnatomyLab2 \
  -destination 'platform=iOS Simulator,name=iPad Air 11-inch (M4)' \
  -parallel-testing-enabled NO
xcodebuild build -project Apps/iOS/Whymu.xcodeproj -scheme AnatomyLab2 \
  -configuration Release -destination 'generic/platform=iOS' CODE_SIGNING_ALLOWED=NO
```

Inspect the Xcode test attachments. On the physical iPad, time the first responsive model, compare the lightest view with all four layers, and repeat selection, zoom, full screen and background recovery for ten minutes. Check the [performance targets](benchmark.md#proposed-limits-for-the-first-physical-run) in Instruments. Report the lab separately from Whymu. Check VoiceOver, larger text, keyboard, touch and offline relaunch. A simulator and a generic Release build cannot establish device frame delivery, memory, heat or scientific accuracy.

### Simulator check · 29 December 2026

The [five unit tests](../../../Apps/iOS/AnatomyLab2Tests/AtlasTests.swift) and [two UI tests](../../../Apps/iOS/AnatomyLab2UITests/AtlasVisitTests.swift) passed on the 10th-generation iPad and iPhone 18 Pro simulators running 27.3. The tests cover the bundled hierarchy, filtering, comparison state, zoom anchoring, portrait and landscape, isolation, full screen and language changes. The first implementation left the sternum and heart highlighted after deselection. The scene now temporarily replaces the selected mesh with a highlighted copy that shares its geometry. Localised screenshot comparisons confirmed restoration. The USDZ validation and unsigned device build also passed. Physical performance and touch confirmation remain open.
