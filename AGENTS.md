# Trabajar en Órbita

Órbita es una web educativa en español e inglés para niños de 7 a 10 años. La experiencia principal es táctil en iPad. Conserva también el uso con ratón, trackpad y teclado.

## Antes de editar

1. Revisa `git status -sb` y los cambios locales. Trabaja sobre las fuentes. Vite regenera `dist/`.
2. Para instalar, arrancar o probar en un iPad físico, consulta el [README](README.md#instalar-el-proyecto). La aplicación se ejecuta en el navegador con TypeScript, Vite y Three.js. No necesita servidor de aplicación ni claves.
3. Abre la sección de la guía correspondiente a tu cambio.

| Si vas a cambiar… | Consulta |
| --- | --- |
| Navegación, reloj, gestos, idioma o accesibilidad | [Interfaz y estado](docs/guia-tecnica.md#interfaz-y-estado) |
| Preguntas, pistas, medallas o aventuras | [Misiones](docs/guia-tecnica.md#misiones) |
| Fichas, cuerpos celestes, órbitas, texturas o cámara | [Astros y escena 3D](docs/guia-tecnica.md#astros-y-escena-3d) |
| Eclipses, alineaciones, diagramas o historia de la estación | [Eventos](docs/guia-tecnica.md#eventos) |
| Posición, modelo o proveedores de la ISS | [Estación espacial](docs/guia-tecnica.md#estación-espacial) |
| Pruebas, recursos estáticos o publicación | [Verificación y entrega](docs/guia-tecnica.md#verificación-y-entrega) |

## Durante el cambio

- Usa frases cortas y ejemplos concretos. Mantén equivalentes los textos, controles y etiquetas accesibles en ambos idiomas. Usa identificadores estables para la lógica.
- Distingue los cálculos físicos de las escalas ilustrativas y las demostraciones. Deja una referencia a la fuente al añadir datos científicos, fechas o recursos de terceros.
- Si se reparte el trabajo, acuerda primero identificadores, tipos y archivos con cada agente. Reserva una revisión independiente y prueba el resultado integrado. `src/main.ts` concentra muchos flujos y conviene que lo edite una sola persona a la vez.

## Antes de entregar

Para cambios de código o contenido, ejecuta `npm test` y `npm run build`. Si cambia lo que se ve o se puede tocar, sigue también las [pruebas de navegador](docs/guia-tecnica.md#verificación-y-entrega). Para cambios solo de documentación, comprueba los enlaces, los comandos y su correspondencia con el código. Revisa el diff, indica qué verificaste y distingue las pruebas con perfil de iPad de las realizadas en un dispositivo físico.
