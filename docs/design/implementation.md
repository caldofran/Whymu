# De los diseños a la app

[Decisiones](decisions.md) · [Componentes](system.md) · [Contenido y progreso](learning.md) · [Comprobaciones nativas](../native.md#verification)

## Primer recorrido que conviene construir

**Primera entrega instalable · [#32, La casa](https://github.com/caldofran/Whymu/issues/32).** Entrar por Órbita → Misiones desde [MissionHub](../../Apps/iOS/App/Games/MissionHub.swift) en el esquema Whymu. Añadir una actividad nativa de principio a fin. Reutilizar el perfil, el idioma y el regreso al mapa. El selector solo ofrece los niveles implementados. Inicio, Temas y la nueva colección completa pueden esperar.

| Entrega | Referencias de interacción | Prueba en el iPad |
| --- | --- | --- |
| 1 · [La casa](../product/orbita/luz.md#la-casa) | C01, S08–S15, S20–S22, J07. Aplicar los controles al giro terrestre. | Girar el globo sin mover el Sol. Resolver desde el amanecer de la casa y volver a mostrar las ventanas opuestas. |
| 2 · [Dos vistas](../product/orbita/visita.md) · [#33](https://github.com/caldofran/Whymu/issues/33) | E08–E09, E13–E14, S09–S15. Ambas vistas comparten una posición lunar. | Conseguir medio disco de dos maneras sin que la sombra terrestre genere las fases. |
| 3 · [De canto](../product/orbita/saturno.md#de-canto) · [#34](https://github.com/caldofran/Whymu/issues/34) | S05–S15, S20–S23, J07. Moneda y anillos sincronizados. | Recuperar el hueco desde abajo y reproducir el fenómeno con otro objeto. |

Desde la primera entrega, aplicar [O1–O4 según corresponda](../product/product-requirements.md#native-órbita-pilot) y registrar la [prueba física #35](../product/review/family.md#órbita-pilot). Extraer solo los componentes necesarios de las áreas 1, 3, 4 y 5 de la tabla siguiente. Usar los roles semánticos y el catálogo bilingüe. Los ejemplos HTML orientan la interacción. No incrustarlos en la app.

## Integración completa de Laboratorio

Tras evaluar las tres pruebas, decidir qué ampliar. Para la navegación completa, la referencia de Saturno recorre M01 → S01 → S08 → S09 → S11 → S12 → S14 → S15 → J01 → S23. Mantener acceso a los dos modelos existentes. El resto de la misión de Saturno y el catálogo ampliado quedan sujetos a los resultados.

| Área y referencias | Punto de partida real | Criterio de aceptación |
| --- | --- | --- |
| 1. Estilos, controles y estados. M01, K07, S20–S22 | [Theme.swift](../../Apps/iOS/App/Theme.swift), [GameTheme.swift](../../Apps/iOS/App/Games/GameTheme.swift), [tokens](tokens.json) | Crear componentes de acción, selección, fila, cabecera y ficha. Probar texto grande, alto contraste y gesto alternativo. Cambiar estilos por flujo, revisando dependencias de las vistas antiguas. |
| 2. Inicio, temas, colección y perfil. M01–M03, K01, J03 | [WhymuApp.swift](../../Apps/iOS/App/WhymuApp.swift), [MuseumHost.swift](../../Apps/iOS/App/Museum/MuseumHost.swift), [MuseumLobby.swift](../../Apps/iOS/App/Museum/MuseumLobby.swift) | Instalación limpia y actualizada llegan al perfil correcto. Abrir ambos modelos directamente. Restaurar origen, estado y foco. Cargar solo una escena pesada cada vez. |
| 3. Modelo de datos y recuperación. S01, D10, D11 | [PlayerStore.swift](../../Apps/iOS/App/Games/PlayerStore.swift), [Catalog.swift](../../Apps/iOS/App/Catalog.swift), [upgrade.md](../product/upgrade.md) | Leer perfiles anteriores y retomar una actividad. Reintento idempotente y cambio de perfil seguro durante la escritura. Confirmar política de sincronización antes de propagar nuevos campos. |
| 4. Aprendizaje guiado. S08–S14, S20–S22 | [Datos web](../../src/content.ts), [exportador](../../scripts/export-catalog.mjs), [escena de Órbita](../../Apps/iOS/App/Scene/), [guion de ejemplo](orbit/guide.js) | Modelo y Pliegue se actualizan desde un mismo estado. El niño puede detenerse de canto, anticipar, equivocarse y aplicar el concepto sin penalización. El reto tiene su propio ángulo. |
| 5. Hallazgos. S14, S15, S23, J01–J08 | [PassportView.swift](../../Apps/iOS/App/Passport/PassportView.swift), [comparación existente](../../Apps/iOS/App/Passport/GravityExperiment.swift) | Guardar es opcional, un fallo es recuperable y el repaso no sustituye la ficha. La colección mantiene acceso a los descubrimientos previos. |
| 6. Ampliar y contrastar. S02–S07, S16–S19, S24, I02–I09 | [Anatomía](../../Apps/iOS/App/Anatomy/), [contenido del brazo](../../src/anatomy.ts), [experimento](../../src/experiment.ts) | Probar cinco niveles relacionados y reutilizar el patrón con el brazo. El contenido define el orden y las observaciones. Ninguna regla general presupone que todo sea un planeta o tenga cinco niveles. |
| 7. Crecimiento y regresión. B01–B06, C06–C09, F–H, K, L09 | [Aventuras](../../Apps/iOS/App/Games/MissionHub.swift), [estación](../../Apps/iOS/App/Station/), [observación](../../Apps/iOS/App/Observing/), [widget](../../Apps/iOS/Widget/) | Probar un tema y muchos, búsqueda sin tildes, retorno, acceso desde el widget y uso sin permisos o red. Solo publicar los temas que tengan contenido revisado. |

## Restricciones de integración

- Mantener la identidad de la app, el esquema de perfiles, las preferencias, la sincronización opcional existente y `orbita://iss`. Esperar a que se cargue el perfil antes de acreditar un descubrimiento. Comprobar migración y reversión con copias ficticias.
- Mantener las claves de preguntas, las cuatro aventuras, las preguntas compartidas de ISS y los seis retos de campo. No reutilizar un ID de la prueba de diseño como clave de estrella. El nivel de perfil actual es `1 + floor((descubrimientos únicos + estrellas únicas) / 5)`. Los guardados no lo modifican.
- Una posición calculada, una órbita de demostración y una ilustración deben distinguirse. Conservar la ventana de estimación y el estado anterior al lanzamiento de ISS. Si falla la red, conservar la experiencia local con indicación del tipo de dato. Mantener la vista manual del cielo, la mesa 3D sin cámara y el calendario sin avisos.
- Mantener operativos iPhone y web. Preparar los datos educativos definitivos en las fuentes bilingües de la web. Seguir la [guía del catálogo compartido](../native.md#extend-the-app) y la [guía de misiones](../technical-guide.md#missions). No importar las láminas ni el JavaScript del visor como lógica de producción.
- Una resolución automática requiere una regla comprobable y una alternativa accesible. Antes de publicar, revisar conjuntamente texto, modelo, fuentes, locución y posibles malentendidos. Registrar revisión y permisos por recurso.

## Matriz mínima de aceptación

| Caso | Acción | Debe ocurrir |
| --- | --- | --- |
| QA-01 · entrada | Abrir con instalación nueva, perfil previo y fallo de lectura | Primera visita inmediata, retorno al perfil previo o recuperación segura. Nunca sobrescribir un perfil por error. |
| QA-02 · aprendizaje | En 23 predecir línea, óvalo y omitir la predicción | Tres explicaciones coherentes. Misma posibilidad de completar. El modelo se detiene en el canto en el primer cruce. |
| QA-03 · revisión | Comprobar antes de tiempo, pedir pista, explorar y volver | Mantener el intento y la pista separados de la exploración. El cambio de idioma conserva valores y respuesta. |
| QA-04 · historial | Completar con cero guardados, guardar dos veces, repetir, quitar de guardados | Conservar progreso, una sola ficha por descubrimiento, evidencia original sin sustitución implícita y sin duplicar logros. |
| QA-05 · interrupción | Rotar, poner en segundo plano, cerrar y reabrir, cambiar de perfil con un guardado pendiente | Volver a la fase y pose correctas. Sin audio obsoleto ni escrituras asignadas al nuevo perfil. |
| QA-06 · catálogo | Probar 2 y 18 temas, búsqueda «orbita», «Moon» y cero resultados, cambiar orden, retirar una entrada | Búsqueda recuperable. Volver al mismo elemento o al vecino. Las medallas anteriores permanecen. |
| QA-07 · acceso | Repetir en ES y EN, por botones, puntero y teclado, sin voz, con texto grande, movimiento reducido y VoiceOver | Resolver sin arrastrar, escuchar ni depender del color. Revisar 1180 × 820, 820 × 1180, 540 × 900 y 390 × 844. |
| QA-08 · compatibilidad | Arranque en frío por widget, sin cuenta, denegar permisos, perder conexión, volver de Anatomía | Carga del perfil antes del crédito, datos demostrativos identificados y alternativa local. Mantener la postura entre capas. |

## Evidencia para cerrar una tarea

Incluir IDs de diseño, estado inicial, pasos, resultado, capturas comparables en ambos idiomas, versión de contenido, controles alternativos y desviaciones justificadas. Registrar entorno y pruebas omitidas. Los [scripts de diseño](README.md#mantenimiento) verifican únicamente referencias web. La app tiene sus propias [pruebas de navegador](../technical-guide.md#testing-and-deployment) y [pruebas nativas](../native.md#verification).

**Antes de ampliar el catálogo**, observar en un iPad físico si el niño descubre cómo mover la moneda sin una demostración adulta. Preguntar qué espera que ocurra después de la línea y pedir que lo enseñe. En otra visita, comprobar si recupera el hallazgo y explica el cambio de punto de vista con otro objeto. Si pulsa siempre la ayuda, comprobar si sabe reproducir el gesto o la alternativa. Si cree que desaparecen las partículas, revisar la representación antes de añadir ejercicios.

Usar perfiles ficticios. Registrar solo la tarea, ayuda requerida, dificultad anónima y cambio propuesto. Dejar fuera del repositorio nombres, fotos, voces y citas identificables. Mantener los [criterios de prueba familiar](../product/product-requirements.md#family-trial) y la [revisión de publicación](../product/review/README.md).
