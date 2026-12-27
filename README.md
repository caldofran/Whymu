# Órbita

Un sistema solar en 3D para explorar en familia en **español e inglés**. El botón EN o ES cambia el idioma sin perder la fecha, la vista ni la pregunta en curso. El navegador recuerda el idioma cuando el almacenamiento local está disponible.

Las imágenes se sirven con la web y los cálculos se realizan en el navegador. El seguimiento de la ISS consulta datos orbitales públicos por Internet. No requiere cuentas, claves de API ni acceso a la ubicación del dispositivo.

Para contribuir al proyecto, empieza por las [instrucciones para agentes](AGENTS.md). La [guía técnica](docs/guia-tecnica.md) explica cómo ampliar las misiones, los astros, los eventos y el seguimiento de la ISS, y cómo verificar los cambios.

## Instalar el proyecto

Con Git, Node.js 22.17 o superior y npm instalados, ejecuta

```sh
git clone https://github.com/caldofran/solar-system.git
cd solar-system
npm ci
```

## Abrir en el iPad

Desde la carpeta del proyecto en el Mac, ejecuta

```sh
npm run ipad
```

Conecta el iPad a la misma red de confianza y abre en Safari la dirección de **Network** que muestra Vite con el puerto 4173. Si aparecen varias direcciones, elige la del Wi-Fi del Mac. Deja el Mac encendido y el proceso activo durante la sesión. Para detenerlo pulsa Control + C. Si quieres alojarlo de forma permanente, `npm run build` genera la carpeta estática `dist/` para servir en la raíz de un sitio.

Para trabajar en el código usa `npm run dev`. La vista 3D requiere WebGL 2. Si el dispositivo no lo admite, se puede seguir leyendo las fichas y jugando a las misiones.

## Seguir la Estación Espacial Internacional

Pulsa **ISS** en la barra superior o en la ficha de la Tierra. La vista «Seguir la ISS» muestra el globo, la estación y un mapa del recorrido sobre la superficie terrestre. El punto amarillo señala el lugar de la Tierra que tiene la estación encima. La distancia a una ciudad de referencia se mide desde ese punto sobre la superficie, sin incluir la altitud. Toca el modelo o pulsa «Ver estación» para girarlo y ampliarlo.

- **Posición estimada**. La web calcula la posición a la hora del reloj con SGP4 mediante [satellite.js](https://github.com/shashwatak/satellite-js). Usa datos orbitales del objeto 25544 de [CelesTrak](https://celestrak.org/NORAD/elements/) y, como respaldo, [Where the ISS at?](https://wheretheiss.at/w/developer). La fecha junto a la fuente es la referencia de la órbita. La posición es una predicción, con posibles desviaciones tras maniobras. La estación, su altura y la iluminación se representan a escala ilustrativa.
- **Órbita de ejemplo**. El cálculo con datos reales se limita a las 24 horas anteriores y las 72 posteriores al instante de referencia. Fuera de ese intervalo se muestra una órbita circular de demostración. La copia incluida y los datos guardados en el navegador tienen los mismos límites de validez. La web busca actualizaciones al visitar la ISS, habitualmente cada cuatro horas mientras la ficha está abierta. Si falla la descarga, vuelve a intentarlo con el proveedor de respaldo.
- **Historia de la ISS**. Los tres hitos muestran el modelo moderno junto al relato del lanzamiento de Zarya, la llegada de la primera tripulación y la llegada de la cúpula. Para fechas anteriores al lanzamiento de 1998 se oculta la estación. Consulta los [datos de NASA sobre la ISS](https://www.nasa.gov/international-space-station/space-station-facts-and-figures/) y los [elementos que la componen](https://www.nasa.gov/international-space-station/international-space-station-assembly-elements/).
- **Misiones de la ISS**. Puedes jugar las tres preguntas desde la ficha de la estación. También aparecen en «Gran viaje».

## Jugar en familia

Abre **Misiones** para elegir entre cuatro aventuras con 32 preguntas diferentes. Si fallas, recibirás una pista y podrás volver a intentarlo. Cada acierto trae una explicación y una estrella. Al completar una aventura ganas una medalla y puedes volver a jugarla.

| Aventura | En inglés | Misiones |
| --- | --- | ---: |
| Gran viaje | Grand tour | 14 |
| Viaje planetario | Planet trip | 6 |
| Lunas misteriosas | Mystery moons | 6 |
| Detectives del espacio | Space detectives | 6 |

Prueba a leer la pregunta en español y la pista o la explicación en inglés con **EN**. Puedes cambiar de aventura o volver al mapa para buscar una respuesta en las fichas. Cada aventura conserva sus estrellas e intentos mientras la página siga abierta, hasta que la recargues.

## Tres cosas que podéis probar

1. **¿Qué gira alrededor de qué?** Toca la Tierra, cambia la velocidad a un día por segundo y observa la Luna. Prueba después con Júpiter. Pulsa «Ahora» para volver al tiempo real.
2. **¿Quién tapa el Sol?** En Eventos elige el eclipse del 12 de agosto de 2026. Identifica los tres astros, avanza un día y pulsa «Volver al instante». Compara la posición de la Luna con la del eclipse lunar del 3 de marzo de 2026.
3. **¿Dónde se esconde el hielo?** Visita Europa desde el menú Astros y busca después los anillos de Saturno. ¿En qué se parecen? Prueba después «Lunas misteriosas».

| Acción | Pantalla táctil | Ratón, teclado o trackpad |
| --- | --- | --- |
| Explorar un astro | Tocar el astro o su nombre | Clic o menú Astros |
| Girar la cámara | Arrastrar con un dedo | Arrastrar o usar las flechas |
| Acercarse y alejarse | Pellizcar o botones + y − | Rueda, pellizco o teclas + y − |
| Desplazar el mapa | Arrastrar con dos dedos | Mayús y arrastrar, o botón derecho |
| Recentrar | Botón de encuadre | Tecla 0 |
| Pausar o reanudar | Botón central del reloj | Espacio cuando el foco está en el mapa |
| Volver | Sistema solar o Explorar | Esc |

## Qué representa la simulación

- El reloj comienza con la fecha y la hora del dispositivo. Se puede explorar entre 1900 y 2100. Las fechas y horas se muestran en la zona horaria del navegador.
- [Astronomy Engine](https://github.com/cosinekitty/astronomy) calcula las posiciones en el plano de referencia de la eclíptica J2000. Las líneas son elipses osculatrices, aproximaciones a las trayectorias en ese instante. El mapa incluye los ocho planetas, el Sol, Plutón, la Luna y los cuatro grandes satélites de Júpiter.
- El mapa inicial amplía los astros y comprime las distancias. En **Vista → Distancias proporcionales** se aplica una sola escala a las posiciones de los planetas y Plutón, conservando los tamaños exagerados. Las fichas de lunas permiten examinarlas sin que el planeta las oculte.
- La iluminación, la orientación de las superficies, el campo de estrellas y los puntos del cinturón son ilustrativos. No se simulan las fases, las sombras locales ni la cobertura de un eclipse en una ciudad concreta.
- Además de los tres hitos de la ISS, hay 16 eventos astronómicos. La línea discontinua une los extremos de la alineación. Las posiciones 3D cambian con el reloj. El esquema de la ficha permanece en el instante indicado, con tamaños y distancias adaptados. En los eclipses se amplía la separación Tierra-Luna. Para el tránsito y la conjunción se mantienen las proporciones de las distancias entre los tres astros.
- Fuentes de las fichas y los eventos en [NASA Science](https://science.nasa.gov/solar-system/), los [catálogos de eclipses](https://eclipse.gsfc.nasa.gov/eclipse.html), el [catálogo de tránsitos](https://eclipse.gsfc.nasa.gov/transit/catalog/MercuryCatalog.html) y [la conjunción de 2020](https://www.timeanddate.com/astronomy/planets/great-conjunction). Los enlaces por año están en `src/astro.ts`.

## Pruebas

- `npm test` comprueba posiciones, rotaciones, órbitas, eventos, recuperación de datos de la ISS y paridad del contenido bilingüe.
- `npm run build` comprueba los tipos y compila el sitio.
- `npm run test:ui` usa Chrome instalado y Playwright con perfil táctil de iPad, con la web de desarrollo en el puerto 5173. Para la versión compilada usa `ORBITA_URL=http://localhost:4173/ npm run test:ui`.
- Para probar WebKit instala el navegador con `npx playwright install webkit` y ejecuta `BROWSER=webkit npm run test:ui`. Las pruebas de arrastre y pellizco usan CDP y solo se ejecutan en Chrome.

## Recursos visuales

Los nombres y coordenadas de las 243 ciudades de referencia de `src/cities.json` proceden de [Natural Earth, Populated Places 1:110m](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/), de dominio público. La selección es limitada y las distancias son aproximadas.

Mapas de planetas, Luna, nubes y Sol de [Solar System Scope](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), con ajustes de color e iluminación en 3D. Mapas de Ío, Europa y Calisto de [USGS, JPL y Caltech](https://space.jpl.nasa.gov/tmaps/jupiter.html). Mosaico de Plutón de [NASA/JHUAPL/SwRI](https://science.nasa.gov/resource/pluto-global-color-map/). [Mapa de Ganímedes](https://commons.wikimedia.org/wiki/File:Ganymede_map_by_Askaniy.png) de Askaniy Anpilogov, USGS, Björn Jónsson, NASA/JPL-Caltech/SwRI/MSSS y Brian Swift, convertido a JPEG y distribuido bajo [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Fondo estelar artístico generado para este proyecto. Los avisos de las bibliotecas están en `public/licenses.txt`.
