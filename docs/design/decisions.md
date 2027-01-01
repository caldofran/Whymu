# Decisiones de producto · Laboratorio

[Guía de implementación](README.md) · [Visión del producto](../product/vision.md) · [Revisión actual](../product/review/README.md)

## Dirección elegida

| ID | Decisión | Consecuencia comprobable |
| --- | --- | --- |
| D-01 | Conservar Whymu y Órbita. Usar la variante C, Laboratorio, como lenguaje visual. | El niño puede abrir un modelo desde Inicio o Temas. Se retiran del flujo principal vestíbulo, carné, libros, paso de página y navegación por habitaciones. Laboratorio es el nombre de la dirección de diseño. Un cambio de marca queda abierto. |
| D-02 | Mantener el tono científico de la variante C. | Usar superficies oscuras, ilustraciones claras y texto legible. La alternativa D con escritura manual y las cubiertas de materiales quedan como exploraciones previas. Ninguna interacción depende de reconocer una textura. |
| D-03 | Pliegue es el pájaro ilustrado que acompaña la experiencia. | Aparece junto al modelo, comenta lo que cambia y propone una acción. Se puede explorar sin voz, registro o tutorial. Respetar la preferencia del guía. Si se oculta la mascota, conservar el texto y los controles. |
| D-04 | Dos entradas igualmente válidas, exploración libre y ruta guiada. | Tocar el tema abre su modelo. Investigar o Continuar abre una lección. Volver de una consulta recupera el punto de partida. La ruta no bloquea la exploración. |
| D-05 | Introducir el concepto mediante interacción antes del reto. | Una pregunta breve, una acción reversible, una comparación y una explicación ligada a lo visible. La predicción es voluntaria. Después se propone una aplicación independiente. |
| D-06 | Progreso por comprensión y curiosidad, sin penalizar el ensayo. | Una observación no equivale a acertar. Se puede repetir, pedir pistas y revisar. No hay vidas, rachas obligatorias, clasificación ni cuenta atrás. Los logros y aventuras anteriores se conservan. |
| D-07 | Resolver y guardar son acciones distintas. | El nivel queda completado al resolver. Guardar crea una ficha que permite explicarlo después. Quitarla, no guardarla o repetir la experiencia mantiene la resolución. |
| D-08 | iPad compartido, 7 a 10 años, en español e inglés. | Cada perfil conserva sus propios avances. Cambiar de idioma conserva la actividad. El texto y el tacto bastan para jugar. Mantener teclado, puntero y controles alternativos. La edad no limita contenidos. |
| D-09 | Diseñar para muchos temas y empezar con los disponibles. | M01–M03 muestran Órbita y Anatomía. B01–B06 ponen a prueba un catálogo mayor. No mostrar tarjetas de temas aún inexistentes. |

## Navegación y retorno

`Inicio / Home`, `Temas / Topics` y `Mis hallazgos / My findings` son los tres destinos principales. El perfil se abre desde el avatar. Cada destino conserva su pila, consulta, filtros, selección, primer elemento visible y desplazamiento. Un modelo o actividad ocupa la ventana y muestra una salida con nombre. El reloj, las efemérides y la estación pertenecen a Órbita.

| Desde | Acción y destino | Al volver |
| --- | --- | --- |
| [M01](boards.html#M01) | Investigar → [S02](boards.html#S02). Tocar las tarjetas → F01 o I01. Mi ruta → S01. | Cargar primero el perfil existente. En una instalación vacía proponer un perfil local sin pedir datos personales. Si la carga falla, reintentar sin reemplazar perfiles. |
| [M02](boards.html#M02) | Continuar → última fase realmente usada. Mi ruta → índice de la misión. | El último intento por misión sigue disponible. Si hay varias, ofrecer A04. Una actualización de datos en segundo plano no cambia la actividad elegida. |
| [M03](boards.html#M03) y [B02](boards.html#B02) | Tema → modelo. En búsquedas mixtas se puede ir directamente a objeto, misión o nivel. | Restaurar el origen real y foco por ID. Si desaparece una fila, enfocar la siguiente disponible. Buscar sin distinguir tildes y con nombres de ambos idiomas. |
| [S01](boards.html#S01) | Nivel → Explora o la fase pendiente. Una revisión inicia otro intento. | Mi ruta vuelve al nivel en su misión. Atrás desde la ruta devuelve a quien la abrió. La lección aislada en HTML usa una cabecera local para poder probarla por separado. |
| [F02](boards.html#F02) o [I03](boards.html#I03) | Abrir un modelo desde un reto y explorar. | Volver al reto recupera el intento. Solo se transfiere la evidencia solicitada. No sobrescribir una postura o una fecha previa sin intención. |
| [J01](boards.html#J01) | Abrir un hallazgo → S23 o J02. Enseñar → J07. | Mantener colección y filtro. Al enseñar, ocultar datos personales. La ficha original sigue disponible tras repasar. |
| [K01](boards.html#K01) | Cambiar de perfil → Inicio del nuevo perfil. | Parar voz y animaciones. Resolver escrituras pendientes con el propietario original. Cerrar sin cambiar devuelve el foco al avatar. |
| [L09](boards.html#L09) | `orbita://iss` → G01 o G02. | Esperar a que se cargue el perfil. Atrás vuelve a Órbita. Reabrir no acredita dos veces. |

## Precedencia y alcance

- **Vigente en el diseño.** M sustituye las portadas A01/A02 para el lanzamiento. S sustituye la secuencia anterior de Saturno y su ruta corta. D07, D10 y D11 siguen ilustrando edición opcional, pausa y error. La edición de notas puede aplazarse sin impedir el guardado. Los estados de escala conservan sus datos ilustrativos.
- **Vigente en la instalación.** Las guías del museo describen la versión en funcionamiento. Conservar identidad, perfiles, idioma, acceso desde el widget y las funciones de las dos salas. [Claves y compatibilidad](../product/upgrade.md). El nuevo nombre visible de la colección es **Mis hallazgos**. El pasaporte actual aporta descubrimientos y medallas que deben seguir accesibles.
- **Hipótesis a validar.** Los dos hitos por nivel, la pausa en el canto, el ritmo de voz y el acceso rápido entre cinco niveles son decisiones de la muestra de Saturno. El catálogo de 18 temas, 108 misiones y 540 plazas prueba capacidad. No fija la cantidad de contenido de lanzamiento ni la dificultad.
- **Pendiente de decisión.** Voz del sistema o grabada, licencia y empaquetado tipográfico nativo, alcance de sincronización de nuevas evidencias, notas personales, otras materias y monetización. La primera entrega puede avanzar con lectura de sistema, fichas locales y dos temas. No incorporar cuentas, telemetría ni nuevas compras por inferencia.
