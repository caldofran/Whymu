# Laboratorio · guía de implementación de Whymu

**Dirección elegida para las próximas interfaces de iPad.** La app instalada sigue utilizando el museo y el pasaporte. Estas referencias describen el destino del rediseño. El código de la app y sus datos publicados mantienen su vigencia hasta migrar cada flujo.

| Necesito… | Abrir |
| --- | --- |
| Ver las pantallas, medir una tarjeta o localizar un estado | [Visor de 131 láminas](boards.html) · [Inventario para agentes](generated/screens.json) |
| Elegir un componente, un color o un tamaño | [Sistema visual](index.html) · [Reglas y estados](system.md) · [Valores canónicos](tokens.json) |
| Probar el comportamiento y las transiciones | [Saturno con Pliegue](saturn.html#nivel-23) · [Ruta de Órbita](saturn.html#ruta) |
| Entender el alcance y las alternativas descartadas | [Registro de decisiones](decisions.md) · [Requisitos de la prueba familiar](../product/product-requirements.md) |
| Añadir un nivel, una prueba o un tema | [Contenido y progreso](learning.md) · [Catálogo de muestra](catalogue.html) |
| Planificar una entrega y validarla | [Secuencia de implementación, riesgos y pruebas](implementation.md) |

Abre los HTML desde una copia local del repositorio. Funcionan sin servidor, red ni compilación. GitHub muestra su código. Para una revisión rápida desde GitHub, pulsa las imágenes de esta página. El visor se maneja con **Índice** o **I**, flechas, selector de recorrido, **Especificación** y **Medir**. El inspector devuelve puntos de referencia aunque la lámina esté escalada. Los botones dibujados son ejemplos. El enlace **Probar en Órbita** abre una lección manipulable.

## Primera entrega

| [M01 · Primera visita](boards.html#M01) | [M03 · Temas disponibles](boards.html#M03) |
| --- | --- |
| [![Inicio con dos temas](previews/M01.jpg)](previews/M01.jpg) | [![Selector con dos temas y actividad en curso](previews/M03.jpg)](previews/M03.jpg) |
| [S09 · Anticipar](boards.html#S09) | [S15 · Recordar](boards.html#S15) |
| [![Saturno visto de canto con dos predicciones](previews/S09.jpg)](previews/S09.jpg) | [![Hallazgo con predicción y resultado](previews/S15.jpg)](previews/S15.jpg) |
| [I02 · Otro tipo de modelo](boards.html#I02) | [B01 · Prueba de escala](boards.html#B01) |
| [![Capas del brazo](previews/I02.jpg)](previews/I02.jpg) | [![Catálogo de muestra con dieciocho temas](previews/B01.jpg)](previews/B01.jpg) |

## Antes de implementar una pantalla

1. Localiza su ID en [screens.json](generated/screens.json). Lee `goal`, `behavior`, `status` y `links`. `source` identifica la fuente editable y `href` abre la lámina. Si tiene `replacedBy`, sigue esa referencia. **M** y **S** mandan en la primera visita y la enseñanza guiada. Las variantes previas se conservan para comparar.
2. Inspecciona la lámina y sus estados vecinos. Anota entrada, salida, acción principal, datos que sobreviven y qué ocurre al interrumpir. Prueba la escena de Saturno cuando corresponda. Para gestos o respuestas de Pliegue prevalece [el contrato didáctico](learning.md).
3. Reutiliza [los componentes](system.md). Usa los roles de [tokens.json](tokens.json) para medidas, colores y movimiento. Los fotogramas ilustran una ventana, un contenido y un tamaño de letra. Evita trasladar coordenadas absolutas a SwiftUI.
4. Vincula cada cambio con sus IDs visuales y los [criterios de aceptación](implementation.md). Incluye evidencia de ambos idiomas, orientación y alternativa al gesto. Separa las comprobaciones de navegador, simulador y hardware.

## Cómo encontrar las demás pantallas

| Serie | Contenido | Uso |
| --- | --- | --- |
| [M01–M03](boards.html#M01) | Primera visita, retorno y selector con dos temas | Inicio actual del diseño |
| [S01–S24](boards.html#S01) | Ruta, cinco niveles, predicción, pistas, resultados, comparaciones y vistas adaptadas | Referencia para la enseñanza |
| [A](boards.html#A03) / [B](boards.html#B01) / [C](boards.html#C01) | Guía, varias sesiones, búsqueda, filtros, rutas y aventuras | Escala, compatibilidad y variantes |
| [D](boards.html#D11) / [E](boards.html#E01) | Borrador, pausa, fallos y formatos de actividad | Patrones auxiliares. Para la secuencia de Saturno, usar S |
| [F](boards.html#F01) / [G](boards.html#G01) / [H](boards.html#H01) | Órbita libre, estación, cielo, mesa, permisos y conexión | Preservar el acceso a funciones actuales |
| [I](boards.html#I01) | Anatomía, capas, postura y retos | Segunda aplicación de los patrones |
| [J](boards.html#J01) / [K](boards.html#K01) | Colección, enseñar, perfiles, familia y ajustes | Estado local y recuperación |
| [L](boards.html#L08) / [S20](previews/S20.jpg) | Vertical, compacto, texto grande, inglés y widget | Adaptación por espacio útil |

## Exportar una pantalla para una tarea

Con Chrome y las dependencias de Whymu instaladas, ejecuta desde la raíz del proyecto lo siguiente.

```sh
node docs/design/tools/render.mjs M01 S09 S20
```

Sustituye los códigos por los de la tarea. Cada lámina produce un PNG y un JSON de medidas en `test-results/design/`, fuera del control de versiones. El JSON recoge elementos DOM visibles, texto, color, marco y fuente. El lienzo del experimento es un único elemento. Las formas dibujadas dentro se consultan en [cosmos.js](orbit/cosmos.js). Usa las medidas para comparar ventanas equivalentes y los tokens para implementar componentes adaptativos.

## Mantenimiento

- Edita los registros de [boards](boards/) o [las escenas de Órbita](orbit/scenes.js) y sus [reglas de representación](orbit/preview.js). [map.js](boards/map.js) mantiene las sustituciones y los recorridos. Evita cambiar un ID para actualizar un título.
- Edita [tokens.json](tokens.json) para cambiar el sistema. Regenera [generated](generated/) y revisa el diff. [assets](assets/) contiene la ilustración de Pliegue, las ilustraciones de referencia y las licencias. [Fuentes y límites de uso](sources.md).
- Las fichas de [orbit](orbit/) y el catálogo de 540 plazas son **datos de diseño**. La aplicación usa los [contenidos compartidos del proyecto](../native.md#extend-the-app). Los ejemplos de Vega, Leo y Luna son ficticios.

Desde la raíz, con las [dependencias del proyecto](../../README.md#getting-started), Chrome y WebKit instalados, ejecuta las comprobaciones que correspondan.

```sh
node docs/design/tools/build.mjs
node docs/design/tools/build.mjs --check
node docs/design/tools/review.mjs
node docs/design/tools/lesson.mjs
node docs/design/tools/gesture.mjs
```

El primer comando regenera los estilos, iconos e inventario. El segundo comprueba que coinciden con las fuentes. El tercero revisa el visor, los componentes y los 131 destinos. Añade `--export` al tercero para renovar las siete imágenes de referencia en Chromium. Los dos últimos ejecutan la visita, los gestos y la lógica de voz. La voz se simula para verificar el contenido y las interrupciones. [Preparar los navegadores](../technical-guide.md#testing-and-deployment).
