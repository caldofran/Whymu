# Sistema de diseño · Laboratorio

[Componentes interactivos](index.html#componentes) · [Tokens](tokens.json) · [Estilos generados](generated/theme.css) · [Visor de pantallas](boards.html)

## Bases

El archivo `tokens.json` contiene los valores de referencia. Los tamaños son puntos útiles en iPad y píxeles lógicos en los HTML de diseño. Aplicar las áreas seguras antes de elegir una composición. No multiplicar por la resolución física. En código usar roles semánticos y un adaptador por plataforma. Mantener el color de un planeta independiente del color de una acción.

| Rol | Token de color | Tratamiento |
| --- | --- | --- |
| Ventana y paneles | `canvas`, `surface`, `raised` | Fondo continuo, una tarjeta para agrupar contenido y una superficie elevada para capas superpuestas. Reservar estrellas y degradados para el modelo o la ilustración. |
| Texto | `label`, `secondary` | Título y consigna en primer plano. Descripciones y unidades en secundario. Usar un fondo sólido si el dibujo compromete la lectura. |
| Acción | `action` y `onAction` | Menta con texto oscuro para la acción principal. Una sola acción principal por decisión. |
| Interacción | `selection`, `hint`, `focus`, `controlEdge` | Radio o marca en selección. Aro exterior al enfocar. Pista con verbo e icono. `decorativeRule` solo separa superficies. |
| Estado | `warning`, `info`, `destructive`, `disabled` | Demostración, información, acción destructiva y espera. Añadir siempre texto o forma. Reservar el visto bueno para logros confirmados. |

Los pares de texto normal deben alcanzar 4,5 a 1 y las marcas imprescindibles de controles 3 a 1 sobre su fondo. Son objetivos de aceptación del proyecto. El generador comprueba pares de referencia. Revisar también superposiciones y fotografías con contenido real.

### Tipografía e ilustración

- Nunito variable. Cada entrada de `font.styles` contiene tamaño, alto de línea y peso. `title` identifica el contexto, `instruction` contiene la tarea, `section` y `card` organizan la jerarquía, `body` explica. `primary`, `control`, `meta` y `category` sirven para acciones, información breve y categorías. En iPad el cuerpo de referencia es 20/28. Reservar mayúsculas espaciadas para etiquetas cortas.
- En SwiftUI respetar Dynamic Type. Usar texto escalable, una segunda línea y luego cambiar de disposición. Evitar reducir las respuestas para que quepan. La fuente web incluida es WOFF2. Para la primera integración nativa se puede usar la tipografía redondeada del sistema con estilos semánticos. Registrar cualquier diferencia métrica y verificar de nuevo antes de fijar la tipografía.
- Pliegue se representa con [el vector original](assets/Pliegue.svg) en color. Mantener proporción y espacio alrededor. No incrustar texto en ilustraciones. Los iconos del visor proceden de Lucide. En la app nativa aprovechar equivalentes de SF Symbols con nombre accesible. Iconos ornamentales fuera del árbol de accesibilidad.
- Usar `space` para separaciones. Preferir 8–12 dentro de un control, 16–24 dentro de una agrupación y 32–56 entre zonas. Radio 18 para pista, 20 para campo, 26 para tarjeta, 30 para escena y 32 para hoja. Cápsulas para acciones. Una tarjeta interactiva agrupa título, imagen y acción en un solo destino, salvo controles independientes claramente separados.

## Adaptación a la ventana

| Ancho útil | Composición | Referencia |
| --- | --- | --- |
| ≥ 1024 | Cabecera de 98. Margen de página 56 y de escena 42. Hasta cuatro tarjetas de al menos 210. Modelo flexible y guía lateral si caben. | [M01](boards.html#M01), [B01](boards.html#B01), [S09](boards.html#S09) |
| 744–1023 | Margen 32. Hasta tres columnas en Temas y dos en Inicio. En vertical colocar modelo, control y explicación en ese orden. | [S20](boards.html#S20), [S23](boards.html#S23) |
| 480–743 | Margen 24. Dos tarjetas o lista. Ficha inferior y edición a ventana completa. | [L08](boards.html#L08) |
| < 480 | Margen 18. Dos tarjetas si cada una dispone de 150 o más. En otro caso una columna. Ocultar atajos secundarios y permitir desplazamiento. | [S22](boards.html#S22), [L06](boards.html#L06) |

Si el modelo pierde sus 560 puntos útiles junto a una guía de 342–386 y su separación, apilar. Con texto grande aplicar esa regla aunque la ventana sea ancha. Disminuir columnas antes de recortar una etiqueta. El cambio de tamaño mantiene pose, foco, selección, filtros y estado de la investigación.

## Contratos de componentes

Los nombres siguientes identifican responsabilidades para los implementadores. Son propuestas de componentes. La biblioteca visual permite probar sus estados principales. No se presupone que existan en SwiftUI.

| Componente | Entradas y estados | Regla y referencia |
| --- | --- | --- |
| `AppHeader` | Destino activo, idioma, perfil, lectura | Tres raíces. Indicar destino seleccionado en texto y estado accesible. En actividad se sustituye por `LessonHeader`. [M03](boards.html#M03) |
| `ResumeCard` | Perfil, actividad, fase, origen | Vacía → inicio sugerido. En curso → reanuda. Completada → siguiente. Mi ruta abre índice. [M01](boards.html#M01), [M02](boards.html#M02) |
| `TopicCard` y `MissionRow` | ID, ilustración, título, recuento real, estado | Reflejar en curso y completado con texto y símbolo. Al volver restaurar la fila. [B01](boards.html#B01), [S01](boards.html#S01) |
| `SearchFilters` | Consulta, ámbito, filtros, orden, foco | Resultados, cero resultados con limpiar, carga, error y reintento sin perder la consulta. [B02](boards.html#B02) a [B06](boards.html#B06) |
| `LessonHeader` | Origen, fase actual, total, idioma y perfil | Tres fases del nivel. Hasta seis hitos usar segmentos y nombre. En recorridos más largos, barra y numerador con unidad. Leer la fase actual. [S12](boards.html#S12) |
| `ExperimentCanvas` | Representación científica, modo del dato, estado manipulable, restauración | Admitir gesto directo, controles equivalentes, indicación de escala o crédito, pausa y reinicio local. [S03](boards.html#S03), [S16](boards.html#S16), [I02](boards.html#I02) |
| `ModelControl` | Valor, rango, paso, anclas, nombre y valor legible | Pista de 9, pulgar de referencia 46, ajustes por pasos y posiciones con nombre. Leer «De lado» además del valor. Admitir flechas sin quedar atrapado en un ancla. [S09](boards.html#S09) |
| `GuidePanel` | Observación actual, explicación breve, gesto sugerido, audio y ayuda | Texto inmediato, lectura opcional, repetir, silenciar y voz no disponible. El botón de ayuda ejecuta el gesto sin resolver el reto. [S18](boards.html#S18) |
| `ChoiceGroup` | Opciones estables, selección única o múltiple, límites | Tarjeta completa de al menos 78, borde y marca accesible. Vacía, elegida, pista, revisable, resuelta. La predicción se puede omitir. [S10](boards.html#S10), [E02](boards.html#E02) |
| `FindingCard` | Evidencia, predicción opcional, resultado y estado local | Resuelto sin guardar, guardando, guardado, fallo con reintento y revisión posterior. Quitar de guardados mantiene progreso. [S14](boards.html#S14), [D11](boards.html#D11), [J08](boards.html#J08) |
| `Sheet` y `InlineNotice` | Título, acción, cierre, origen, prioridad | La hoja atrapa el foco, admite Escape y lo devuelve al origen. Un aviso en línea mantiene manipulable la escena. Proteger los borradores. [K06](boards.html#K06), [G02](boards.html#G02) |

### Acciones y estados

| Estado | Respuesta |
| --- | --- |
| Normal y pulsado | Principal de 60 de alto, secundario de 50, filtro de 46, objetivo mínimo de 44 × 44 y deseado de 48. Separar objetivos al menos 8. Al pulsar, escala 0,98 durante 80 ms. |
| Puntero y teclado | Realzar el fondo al pasar. Foco de 3 con 3 de margen. Tab para avanzar, Intro o Espacio para activar, Escape para volver o cerrar. Ninguna acción depende de pasar el puntero. |
| Pendiente | Explicar qué falta. Conservar tamaño y etiqueta durante la operación. Evitar doble envío. No prometer éxito antes de la escritura. |
| Seleccionado | Fondo de selección, borde de 2,5 y marca. El estado se anuncia. Evitar la marca de acierto para una predicción. |
| Error y recuperación | Explicar con verbo concreto, mantener el contexto, ofrecer otra vía o reintentar. No restar logros ni borrar respuestas válidas. |
| Confirmación | Reacción de 140 ms, navegación de 220 ms y celebración opcional de hasta 550 ms sin bloquear. Con movimiento reducido, sustituir desplazamientos por corte o fundido de hasta 100 ms. |

**Orden accesible de una actividad.** Origen y progreso, título, descripción del modelo, controles equivalentes, explicación y ayuda, decisiones y acción principal. Anunciar un cambio significativo al terminar el gesto. Silenciar lecturas pendientes en segundo plano. Verificar texto grande, alto contraste, VoiceOver y operación sin sonido. Los HTML sirven como referencias de diseño, sin equivaler a una certificación de accesibilidad.
