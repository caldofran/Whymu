# Órbita

Un sistema solar en 3D para explorar en familia, en español. Los cálculos y las imágenes se sirven desde el propio proyecto. No se necesitan claves de API, cuentas ni un servicio de astronomía externo.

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

## Tres cosas que podéis probar

1. **¿Qué gira alrededor de qué?** Toca la Tierra, cambia la velocidad a un día por segundo y observa la Luna. Prueba después con Júpiter. Pulsa «Ahora» para volver al tiempo real.
2. **¿Quién tapa el Sol?** En Eventos elige el eclipse del 12 de agosto de 2026. Identifica los tres astros, avanza un día y pulsa «Volver al instante». Compara la posición de la Luna con la del eclipse lunar del 3 de marzo de 2026.
3. **¿Dónde se esconde el hielo?** Visita Europa desde el menú Astros y busca después los anillos de Saturno. En Misiones hay 11 preguntas que se pueden resolver leyendo las fichas.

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
- Los 16 eventos son una selección. La línea discontinua une los extremos de la alineación. Las posiciones 3D cambian con el reloj. El esquema de la ficha permanece en el instante indicado, con tamaños y distancias adaptados. En los eclipses se amplía la separación Tierra-Luna. Para el tránsito y la conjunción se mantienen las proporciones de las distancias entre los tres astros.
- Fuentes de las fichas y los eventos en [NASA Science](https://science.nasa.gov/solar-system/), los [catálogos de eclipses](https://eclipse.gsfc.nasa.gov/eclipse.html), el [catálogo de tránsitos](https://eclipse.gsfc.nasa.gov/transit/catalog/MercuryCatalog.html) y [la conjunción de 2020](https://www.timeanddate.com/astronomy/planets/great-conjunction). Los enlaces por año están en `src/astro.ts`.

## Pruebas

- `npm test` comprueba posiciones, rotaciones, órbitas y eventos.
- `npm run build` comprueba los tipos y compila el sitio.
- `npm run test:ui` usa Chrome instalado y Playwright con perfil táctil de iPad, con la web de desarrollo en el puerto 5173. Para la versión compilada usa `ORBITA_URL=http://localhost:4173/ npm run test:ui`.
- Para probar WebKit instala el navegador con `npx playwright install webkit` y ejecuta `BROWSER=webkit npm run test:ui`. Las pruebas de arrastre y pellizco usan CDP y solo se ejecutan en Chrome.

## Recursos visuales

Mapas de planetas, Luna, nubes y Sol de [Solar System Scope](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), con ajustes de color e iluminación en 3D. Mapas de Ío, Europa y Calisto de [USGS, JPL y Caltech](https://space.jpl.nasa.gov/tmaps/jupiter.html). Mosaico de Plutón de [NASA/JHUAPL/SwRI](https://science.nasa.gov/resource/pluto-global-color-map/). [Mapa de Ganímedes](https://commons.wikimedia.org/wiki/File:Ganymede_map_by_Askaniy.png) de Askaniy Anpilogov, USGS, Björn Jónsson, NASA/JPL-Caltech/SwRI/MSSS y Brian Swift, convertido a JPEG y distribuido bajo [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Fondo estelar artístico generado para este proyecto. Los avisos de las bibliotecas están en `public/licenses.txt`.
