# Guía técnica de Órbita

Para configurar el entorno, consulta el [README](../README.md#instalar-el-proyecto). Para elegir qué parte del proyecto tocar, usa el [índice de tareas](../AGENTS.md#antes-de-editar). Las rutas que aparecen en esta guía parten de la raíz del repositorio.

## Interfaz y estado

`index.html` contiene la estructura fija. [main.ts](../src/main.ts) conecta el DOM con el reloj, las fichas, los diálogos y la escena. El estado `page` distingue la vista general, un destino, un evento astronómico y un hito de la ISS. Los diálogos se superponen a la vista en curso. Así se puede abrir una misión y volver a explorar.

- **Reloj.** `frame` usa `Date.now()` en directo. En simulación, `time` avanza en milisegundos según `playing`, `rate` y el tiempo transcurrido. Usa `travel(ms)` para saltar a una fecha y pausar dentro del intervalo 1900–2100. Pasa el mismo `time` a la escena y a los paneles. Reserva el tiempo de animación para efectos decorativos, de modo que los planetas se detengan al pausar.
- **Controles.** Para un botón fijo, revisa `index.html`, su manejador en `main.ts` y `src/style.css`. Declara el icono de Lucide en la importación y en `icons`. `openModal` e `inspect` sustituyen el contenido de sus paneles. Vuelve a enlazar los botones generados después de cada renderizado y conserva el foco del teclado al cambiar de paso.
- **Idiomas.** [language.ts](../src/language.ts) gestiona `lang`, `t(es, en)`, formatos locales, cabecera y ayuda. [education.ts](../src/education.ts) selecciona fichas, preguntas y eventos. `changeLanguage` vuelve a pintar la vista. Comprueba también el texto dentro del diálogo activo, los atributos ARIA y las etiquetas de la escena. El idioma se recuerda en `localStorage` cuando está disponible.
- **Entrada.** Los atajos viven en `window.onkeydown`, los gestos y la selección en [scene.ts](../src/scene.ts). Al abrir un diálogo, las teclas deben actuar sobre él. Al arrastrar o pellizcar, soltar los dedos debe dejar la vista libre de selecciones accidentales.

## Misiones

### Añadir una pregunta a una aventura

1. Añade un objeto a `bilingualMissions` en [content.ts](../src/content.ts). Usa tres identificadores distintos. `Mission.options` admite los astros de `Id` y la ISS. Para usar el cinturón de asteroides (`Belt`) como respuesta habría que ampliar el tipo. La respuesta debe ser una de las opciones. Las dos versiones comparten opciones, orden y solución.
2. Escribe una pista que ayude a buscar la solución en una ficha o evento y una explicación que enseñe algo al acertar. Puedes insertar este ejemplo dentro del array para probarlo.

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

3. Actualiza los recuentos en [Jugar en familia](../README.md#jugar-en-familia) y [content.test.mjs](../tests/content.test.mjs). Esta prueba también fija el orden de las respuestas de Gran viaje y de la ISS. Si cambias las misiones de la estación, revisa su recorrido y los títulos con el número de preguntas en [ui.mjs](../tests/ui.mjs).
4. Falla una vez, cambia el idioma, vuelve al selector y entra de nuevo. Deben conservarse la pregunta, la opción descartada y la pista traducida. Termina la aventura y comprueba que repetirla mantiene intactas las demás.

### Añadir una aventura

`questionsFor` en `main.ts` decide qué se juega. Las preguntas sin `topic` pertenecen a `classic`. Las de `ISS` aparecen tanto en `classic` como en el acceso directo de la estación, con progreso independiente. Los demás grupos se identifican por su `topic`.

Para un grupo nuevo, amplía `Mission.topic`, añade una tarjeta en `missionPacks` y una entrada inicial en `missionProgress`. Usa el mismo identificador en las preguntas, el estilo de `[data-pack]` y los grupos que recorren las pruebas. Comprueba la cuadrícula en vertical y horizontal. El progreso actual vive en memoria hasta recargar la página.

## Astros y escena 3D

Para cambiar un dato de una ficha, edita `info` y `englishInfo` en `src/content.ts`. Los identificadores internos son comunes a los dos idiomas. `Destination` incluye dos casos especiales, `Belt` e `ISS`, que tienen ficha y una representación propia fuera de las efemérides de `Id`.

Para añadir un cuerpo con órbita, recorre estas capas en orden.

1. **Datos físicos.** En [astro.ts](../src/astro.ts) revisa `Id`, las listas de cuerpos y `parent`. Implementa el vector de `positions`, el estado dinámico de `orbitalState` que alimenta `orbit` y el ángulo de `spin`. El código actual distingue la Luna terrestre y los cuatro satélites galileanos. Para otra familia de lunas comprueba antes qué efemérides y parámetros físicos están disponibles.
2. **Coordenadas.** `orbitalState` entrega posición y velocidad ecuatoriales J2000 (EQJ) en UA y UA/día, y el parámetro gravitatorio `gm` en UA³/día². `orbit` aplica la rotación a la eclíptica. En cambio, `positions` ya devuelve vectores en la eclíptica media J2000, en unidades astronómicas respecto al cuerpo padre. `scene.draw` transforma `[x, y, z]` en `[x, z, -y]` y suma la posición del planeta a la de sus lunas. Sumarla también en `astro.ts` desplazaría dos veces la luna. `spin` devuelve radianes.
3. **Vista.** En `scene.ts` ajusta `radii`, `route` y `au` para la representación. Conserva la distinción entre las distancias proporcionales y el mapa comprimido. Revisa el enfoque, la cámara, la selección y las etiquetas. Comprueba que sin WebGL 2 sigan disponibles las fichas y las misiones.
4. **Aspecto.** [worlds.ts](../src/worlds.ts) crea las superficies con `appearance` y `makeWorld`. Reutiliza geometrías y texturas, en especial dentro del ciclo de dibujo. Al añadir un mapa en `public/maps/` revisa también la miniatura de `chip` en `main.ts`, la procedencia y la licencia en el README y los créditos de la ayuda.
5. **Catálogo y pruebas.** Revisa `all`, `renderBody` y la agrupación de Astros. `planets` incluye Plutón, pero el menú toma los primeros ocho y ofrece Plutón por separado. [astro.test.mjs](../tests/astro.test.mjs) comprueba el orden, padres, ejes, rotación y cierre de órbitas. Amplía las comprobaciones para el nuevo cuerpo y revisa el recuento de fichas en [content.test.mjs](../tests/content.test.mjs).

## Eventos

**Evento astronómico.** Añade a `events` en `src/astro.ts` el instante verificado con su fuente, en orden cronológico y con zona UTC explícita, por ejemplo `Date.parse('2026-08-12T17:46:00Z')`. El navegador lo mostrará en hora local. Comprueba el nombre y la descripción en español y añade la entrada inglesa en `englishEventText` de `src/education.ts`.

La clave de traducción es la fecha **UTC** `YYYY-MM-DD`. Una clave ausente deja el texto español en la vista inglesa. Dos eventos en el mismo día compartirían traducción y podrían compartir diagrama. Si necesitas ese caso, introduce un identificador inequívoco en ambos lugares y pruébalo en los dos idiomas.

- [eventView.ts](../src/eventView.ts) crea el SVG accesible del instante seleccionado. Revisa `annularDates`, `lunarTypes` y las excepciones por fecha. Un eclipse parcial de Sol requeriría su propio dibujo. El esquema queda fijo al avanzar el reloj.
- `eventBodies` y `align` en `scene.ts` controlan la escena dinámica. El tránsito actual corresponde a Mercurio y la conjunción a Júpiter y Saturno. Para otros protagonistas adapta también la cámara, los textos y las comprobaciones de efemérides en `tests/astro.test.mjs`.
- Las pruebas exigen instantes estrictamente crecientes y una diferencia inferior a dos minutos respecto al máximo calculado para eclipses y tránsitos. En ambos idiomas, abre el evento, comprueba el dibujo y la hora, avanza el reloj y pulsa «Volver al instante».

**Hito de la ISS.** Añade `time` y ambos textos con su fuente a `milestoneText` en `src/education.ts`. La vista usa el modelo moderno con un aviso histórico. Prueba el salto de fecha, «Volver al instante» y «Ver la ISS ahora» desde la ficha.

## Estación espacial

Hay dos tiempos distintos. `refreshISS` busca datos orbitales recientes según el reloj real. `stationFrame(time)` utiliza la fecha que está explorando el niño. Así se puede pausar o retroceder sin descargar datos en cada fotograma.

- [iss.ts](../src/iss.ts) valida los elementos orbitales de CelesTrak y del proveedor de respaldo, gestiona la caché y calcula posiciones con SGP4. Respeta los intervalos de consulta y la deduplicación. Los [límites de validez](../README.md#seguir-la-estación-espacial-internacional) se miden desde la época de los datos orbitales.
- [stationPanel.ts](../src/stationPanel.ts) y [stationScene.ts](../src/stationScene.ts) comparten posición y trayectoria. `IssFix` expresa latitud y longitud en grados, altura en km y velocidad en km/h. El panel usa `src/cities.json` para referencias geográficas locales. [stationModel.ts](../src/stationModel.ts) construye la maqueta.
- Antes de `ISS_LAUNCH_MS` oculta la estación. Fuera de la ventana válida conserva el aviso de demostración. Si actualizas `bundledOrbit`, revisa la fecha fija y las coordenadas esperadas en [iss.test.mjs](../tests/iss.test.mjs) y `tests/ui.mjs`. Valida sin conexión, con datos caducados y al recuperar la red con el reloj pausado.

## Verificación y entrega

Desde la raíz, `npm test` ejecuta las pruebas de Node. `npm run build` comprueba los tipos y genera `dist/`. Para aislar un fallo puedes ejecutar, por ejemplo, `node --experimental-strip-types --test tests/content.test.mjs`. Los tests de Node importan las fuentes TypeScript directamente, sin la resolución de módulos de Vite.

Para verificar la compilación, en una terminal ejecuta `npm run preview -- --port 4173 --strictPort`. En otra, con Chrome instalado, ejecuta los siguientes comandos. La instalación de WebKit solo es necesaria si falta el navegador de Playwright.

```sh
ORBITA_URL=http://localhost:4173/ npm run test:ui
npx playwright install webkit
BROWSER=webkit ORBITA_URL=http://localhost:4173/ npm run test:ui
```

- Si usas un servidor ya abierto, configura `ORBITA_URL` con su dirección y recompila si sirve `dist/`. Sin la variable, las pruebas esperan el servidor de desarrollo en el puerto 5173.
- `tests/ui.mjs` fija el reloj, usa UTC y bloquea solicitudes externas. Para verificar un proveedor real, abre la ISS fuera de la prueba, comprueba la respuesta de red y la fecha de referencia mostrada. La prueba automática por sí sola no acredita una descarga reciente.
- Comprueba el flujo modificado en ES y EN. Chrome cubre arrastre y pellizco mediante CDP. WebKit cubre pulsaciones táctiles. Para verificar Safari en el equipo real sigue [Abrir en el iPad](../README.md#abrir-en-el-ipad).
- El sitio está preparado para la raíz de un dominio. Para servirlo bajo una subruta, revisa `base` de Vite y las rutas de imágenes, en particular `/maps/` en `chip`. Abre la compilación en esa subruta y comprueba las miniaturas y las texturas. Subir el código a GitHub y desplegar el sitio son operaciones distintas.
