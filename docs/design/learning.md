# Aprender con Pliegue

[Probar el nivel 23](saturn.html#nivel-23) · [Ver la secuencia](boards.html#S08) · [Guía de implementación](README.md)

## Qué cuenta cada número

| Concepto | Ejemplo | Cómo utilizarlo |
| --- | --- | --- |
| Tema / Topic | Órbita | Contenedor con modelo libre, misiones y profundidad preferida. |
| Misión / Mission | El caso de Saturno | Una gran pregunta dividida en referencias a niveles ordenados. Distinguir obligatorios de ampliaciones. |
| Nivel / Level | Los anillos de Saturno, 23 en la muestra | Unidad de aprendizaje con un objetivo observable. Los números sirven para ordenar la vista. |
| Fase / Phase | Explora → Reto → Hallazgo | El niño experimenta, aplica y obtiene una explicación. La fase Reto puede tener varios pasos. |
| Profundidad / Depth | Descubre, Explora, Investiga | Cantidad de explicación y apoyo por tema. No es un requisito de acceso ni depende de puntos. |
| Nivel de perfil / Explorer level | Nivel 5 de Vega | El cálculo existente usa objetos descubiertos y estrellas únicas. Un nivel didáctico completado no aumenta automáticamente el nivel del perfil. |

En las láminas anteriores, «5 retos» podía designar el total de una misión. Para los nuevos itinerarios, contar **niveles** en el índice, **fases** dentro del nivel y **respuestas** solo en un cuestionario. Mantener el vocabulario de las aventuras existentes al abrirlas. La progresión didáctica no sustituye a su historial.

## Contrato de un nivel

1. **Explora.** Una pregunta concreta y un modelo activo desde el principio. Pliegue llama la atención sobre algo visible, propone una acción reversible y responde al cambio. Los gestos, los controles de posición y la demostración guiada conducen al mismo estado. El niño puede volver a la situación inicial.
2. **Observa y predice.** Definir qué cambio merece una explicación. Al soltar o detenerse en un estado significativo, registrar la observación una sola vez. Si una predicción aporta valor, permitir elegir, revisar u omitir. Admitir una hipótesis equivocada sin penalización ni respuesta roja.
3. **Reto.** Tras observar la relación, proponer un caso que requiera aplicarla. Separar las variables de exploración y del intento evaluable. Una pista señala el fenómeno. **Explorar de nuevo** guarda la respuesta y recupera el modelo. Solo **Comprobar** evalúa.
4. **Hallazgo.** Registrar la resolución por perfil y nivel. Mostrar qué sucedió, por qué y cómo volver a probarlo. Si hubo hipótesis, confrontarla con la evidencia. Si no hubo, omitir esa fila. Permitir seguir, guardar o revisar sin repetir créditos. Al cerrar la misión, proponer que el niño lo demuestre a alguien.

### Saturno como caso de referencia

Las coordenadas siguientes están normalizadas de 0 a 100 y solo sirven para reproducir los ejemplos. Son parámetros de interfaz. Los tamaños, tiempos y ángulos del dibujo no representan mediciones del cielo.

| ID de muestra | Modelo y observaciones | Aplicación |
| --- | --- | --- |
| [`particles` · 21](boards.html#S02) | La lupa llega a 100 y el eje pasa de ampliación a tiempo. Al avanzar el fragmento hasta al menos 42 se observa el movimiento. Se puede rebobinar. | ¿Qué vería una cámara al acercarse a una banda? |
| [`perspective` · 22](boards.html#S05) | Girar una moneda, ver el canto en 50 y alcanzar el reverso desde 82. En el primer cruce la vista se fija en el canto hasta levantar el dedo. | Explicar una tapa redonda que llega a parecer una raya. |
| [`edge` · 23](boards.html#S08) | Mover el punto de vista. Canto en 50, ajuste a ±3, lado inferior desde 71. La moneda cambia a la vez. Aceptar óvalo o línea en el centro y comparar al cruzar. | El intento empieza en 50. Llegar desde abajo a 82 o más y comprobar. Una predicción de línea puede coexistir con un reto correcto. |
| [`hubble` · 24](boards.html#S16) | Dos lupas coordinadas. Visitar el extremo izquierdo hasta 22 y el derecho desde 78, en cualquier orden. Leer fechas y describir ambos encuadres. | Elegir la foto más de perfil y explicar dónde mirar. |
| [`test` · 25](boards.html#S17) | A fija. En B comprobar tamaño ≥35 con vista 9 ±4. Luego tamaño ≤5 y distancia al centro menor de 23. Si cambian las dos variables, ayudar a igualar tamaños. | Proponer una comparación de un aro cambiando solo la cámara. |

**Referencias ejecutables.** [Guion y condiciones](orbit/guide.js), [gestos, lectura y accesibilidad](orbit/workshop.js), [dibujos](orbit/cosmos.js), [escenas de prueba](orbit/scenes.js) y [respuestas de ejemplo](orbit/lessons.js). La marca de observación se mantiene al deshacer el gesto. Reiniciar el experimento borra sus marcas provisionales y la hipótesis actual. Una ficha ya guardada sigue intacta.

**Lectura.** El texto cambia con el modelo. Oír empieza mediante una acción explícita. Leer al soltar o estabilizarse durante unos 420 ms. Interrumpir frases obsoletas, combinar explicación e indicación y evitar repeticiones por cada píxel. Oír, repetir y silenciar funcionan en el idioma seleccionado. Mantener el texto al faltar la voz. Al cambiar de perfil detenerla. Al volver del segundo plano esperar la siguiente acción.

## Información que debe viajar entre pantallas

| Registro | Clave y datos mínimos | Invariante |
| --- | --- | --- |
| Definición editorial | ID canónico y versión, tema, concepto, pregunta, modelo, instrucciones y fuentes | Misma identidad para ES y EN. Los textos se localizan. Fotografía, ilustración, simulación y cálculo se distinguen en la propia escena. |
| Posición en la misión | ID de misión y referencia al nivel, orden, obligatorio o extra | Reordenar o reutilizar un nivel mantiene sus créditos. Una extensión futura no borra una medalla obtenida. |
| Intento | UUID del perfil, misión, nivel, ID del intento, versión, fase, origen, observaciones, hipótesis opcional, parámetros de exploración, respuesta, orden de opciones, pista | El último intento se restaura por misión. Cerrar una hoja o cambiar de idioma no genera otro intento. Un nuevo repaso no modifica resultados previos. |
| Resolución | Perfil, ID canónico de actividad, evidencia y fecha | Idempotente. Dos toques, dos rutas o reabrir el resultado no multiplican logros. Una actividad desconocida no se marca como resuelta. |
| Hallazgo personal | Perfil, ID de descubrimiento, versión de modelo, parámetros iniciales y finales, tipo de dato, hipótesis opcional, resultado y nota opcional | Conservar una instantánea independiente del modelo vivo. Al repetir no reemplazarla automáticamente. Permitir recuperar una versión legible si se retira la actividad. |

**Secuencia de escritura propuesta.** Asociar el propietario al iniciar el intento. Guardar a cambios significativos, salida y segundo plano. Persistir resolución y evidencia antes de confirmar el nivel. Guardar la ficha personal en otra operación. Si falla, conservar en el perfil original lo que aún pueda recuperarse, ofrecer reintento y marcar el estado pendiente. No afirmar que algo está guardado sin confirmación. Si la escritura de un borrador no es posible, resolverlo antes del cambio de perfil. La lectura del usuario siguiente no debe exponer el intento ni la nota anterior.

El ejemplo HTML guarda estados de demostración en `whymu.design.orbit.1` por navegador. Usa alias, índices y datos sintéticos. **En producción** enlazar por UUID e ID canónico. No persistir los números 21–25, los códigos de láminas, los títulos traducidos ni la posición de una opción como identidad. Conservar las [claves de actualización](../product/upgrade.md).

## Plantilla para una actividad nueva

Copiar este bloque en la tarea editorial. Si falta un contenido o formato, ofrecer una alternativa revisada o volver a la ruta. Nunca conceder un acierto ficticio.

```text
Tema, misión, concepto, ID estable del nivel y versión
Pregunta del niño y qué debería poder demostrar al terminar
Error de interpretación probable
Magnitud que puede cambiar y qué permanece fijo
Estado inicial, límites, anclas, gesto, alternativa sin arrastre y reinicio
Observación → qué ve → qué explica Pliegue → qué puede hacer
Predicción opcional, alternativas y reacción para cada caso
Reto de aplicación, regla de evaluación, tolerancia o empates, pista y reintento
Evidencia guardable, explicación final y pregunta para enseñar a otra persona
ES y EN para textos, audio, valores, instrucciones y nombres accesibles
Origen de datos, limitaciones, autoría, derechos, revisión científica y fecha
Pruebas de progreso, rotación, cambio de perfil, interrupción y modo sin red
```

| Formato reutilizable | Referencias | Alternativa o caso límite |
| --- | --- | --- |
| Elegir o reconocer una imagen | E01–E03, E11 | Opción con nombre, orden estable, pista y respuesta revisable. |
| Ordenar o clasificar | E04–E05 | Mover por botones o elegir elemento y grupo. Definir empates y deshacer. |
| Problema de cantidad | E06, E06b | Unidad visible, rango, teclado, decimales locales y tolerancia de evaluación. |
| Gráfico y tabla | E07, E10 | La misma serie y selección con unidades, descripción y tabla navegable. |
| Predecir y comparar | E08–E09, S09–S11 | Un cambio por prueba. Predicción opcional y comparación reversible. |
| Localizar y recoger evidencia | C07, F02, I06–I08 | Acceso por lista y región visible. Las capas ocultas no capturan gestos. |
| Capturar y justificar | E12–E14 | Conservar dos conjuntos de parámetros y compararlos. No calificar automáticamente una frase libre. |

**Otro tema que debería funcionar con el mismo patrón.** En Anatomía, fijar una postura del brazo, cambiar la capa, anticipar qué se moverá y comparar al flexionarlo. La guía y el historial son compartidos. El modelo, las zonas seleccionables y la evidencia son propios del brazo. Validar la explicación con los [criterios de Anatomía](../product/anatomy/visit.md).
