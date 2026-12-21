# Estado · 21 de diciembre de 2026

**Versión jugable en main.** [MAAI.html](../MAAI.html) es el juego completo en un archivo. [index.html](../index.html) carga las mismas fuentes sin empaquetar. Leer primero [AGENTS.md](../AGENTS.md). Para reconstruir y probar, seguir [arquitectura](arquitectura.md).

## Qué se puede jugar

- Campaña de tres capítulos y 15 encuentros como tori. La orilla introduce la distancia, El viento cambia el ritmo y Mar de luna retira las señales de precisión. El final muestra el saludo y la bahía iluminada antes del resumen.
- El eco cambia el papel a uke. Cinco tramos para conservar la conexión al acercarse y ceder. Se puede invertir el lado al acabar. Disponible de entrada.
- Dos aguas se abre al completar la campaña. Cuatro encuentros en dos pares. El paso de la pareja cambia según la llegada al aro. Las marcas se guardan por separado.
- **Ver jugada** conserva un máximo de cinco segundos de juego a 24 muestras por segundo. Las pausas guiadas largas se acortan para conservar la entrada. Reproducción a media velocidad, controles por fotograma y barra con marcas de oportunidad. C o el botón del rombo verde detiene la repetición en el momento clave.
- Teclado, puntero, ayuda adaptable, ritmo lento, movimiento reducido, seis páginas de cuaderno, música sintetizada y guardado local al completar capítulos.

## Qué se ha comprobado

- 38 pruebas automáticas con Node 24.24.0. Cubren las reglas, el cambio de lado y de ritmo, la ayuda, el guardado, la pausa, la repetición y las llamadas a un doble de Web Audio. La comprobación de audio detecta parámetros inválidos, fuentes sin fin y fallos al silenciar. No mide la calidad sonora.
- Se ejecutaron las dos ediciones del juego en Node con Canvas 2D real mediante `@napi-rs/canvas` 0.1.100, una simulación de los eventos del navegador y reloj controlado. Se completaron los 15 encuentros, la despedida y los cinco tramos de El eco. En los capítulos dos y tres la prueba mide sobre el lienzo la separación entre los hakama para entrar y soltar. En El eco reacciona a las señales visibles. Se probaron errores, pausa en mitad del giro, teclado, puntero, revisión y cambio de lado.
- En las dos ediciones también se jugó Dos aguas con teclado y se saltó a la reacción con el puntero. Se comprobó que repetir un ritmo con buen giro conserva la racha. En la primera pareja, a 120 pasos por segundo y con ritmo normal, pisar el reflejo al inicio abrió la entrada a los 2,633 s. Esperar la aceleración y después caminar al centro la abrió a los 1,625 s. Son tiempos de la simulación.
- Se inspeccionaron fotogramas de las cinco paletas, menús, entradas, giro, errores, revisión y final. `node scripts/pack.cjs --check` comprueba la igualdad entre fuentes y distribución. Las dos imágenes del README corresponden a los fotogramas `home` y `pair-review` del recorrido en Canvas.
- El entorno de esta sesión impide servir HTTP local y el navegador integrado no admite archivos locales. Quedan pendientes navegador real, escucha, móvil físico y pruebas con personas. El resultado de la simulación no acredita aprendizaje ni diversión.

## Decisiones que conviene preservar

Se puede entrar antes o después cambiando de posición. Las pausas de aprendizaje dejan tiempo para observar. Al tercer capítulo se retira la señal explícita de entrada y giro, recuperable tras dos fallos con ayuda activa. En El eco se ajustó el inicio de la conexión al área visible y se suavizó la penalización cuando el jugador ya está corrigiendo. Ver [visión](vision.md), [fundamentos y fuentes](aikido.md) y [arte](arte.md).

## Siguiente sesión

1. Ejecutar el recorrido manual documentado en arquitectura en un navegador disponible. Comprobar la escucha y el tamaño de las zonas táctiles en horizontal.
2. Contrastar la lectura de la postura antes de revelar pistas. Observar si un principiante resuelve el cambio de lado y si un practicante reconoce el giro y la iniciativa. Revisar apoyos y contactos con un instructor.
3. Comparar Dos aguas con la campaña en pruebas con personas. Comprobar si se entiende el efecto del primer paso, si se logra cambiar de ritmo deliberadamente y si la revisión mejora el siguiente intento. Conservar la campaña hasta tener evidencia de mejora.

## Puntos recuperables

| Commit | Hito |
| --- | --- |
| 2757294 | Investigación, visión y criterio de éxito |
| 07d1044 | Motor del encuentro |
| 0730a9b | Bahía y figuras |
| c3f7f0f | Primera campaña jugable |
| b3d1718 | Práctica de uke |
| ff3421d | Repetición interactiva |
| ddd3cdf | Primera edición de un solo archivo |
| f7f82d3 | Campaña con despedida, El eco y repetición antes de Dos aguas |

GitHub es la fuente de verdad. El directorio Git del clon de esta sesión está montado en solo lectura y partía de `0eda927`. Los commits se hicieron directamente en main mediante la integración de GitHub. Al reanudar, comparar con main antes de interpretar el estado del clon o de hacer un pull sobre archivos sin seguimiento. Conservar cualquier cambio que difiera.
