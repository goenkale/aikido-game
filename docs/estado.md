# Estado · 21 de diciembre de 2026

Abrir `index.html`. Una campaña de tres capítulos con 15 encuentros y una práctica como uke con 5 tramos, El eco. Menús, cuaderno, pausas, ayuda, sonido sintetizado, teclado, puntero y almacenamiento local. Primer corte jugable anterior a El eco en `c3f7f0f`.

## Verificación

- Pasan 27 pruebas de reglas, campaña, pausa, repetición y persistencia con Node 24. En El eco se ensayaron cinco intervalos de decisión, dos orientaciones y ambos ritmos. Se ajustó el inicio de la conexión al área visible y se suavizó la penalización cuando el jugador ya está corrigiendo. También se completaron los cinco tramos en Canvas y se inició la repetición desde el otro lado.
- La opción **Ver jugada** guarda cinco segundos como máximo. Reproduce los pasos, el intervalo de entrada y el instante de soltar a media velocidad. Las pausas guiadas largas se acortan para conservar la entrada en la repetición. El eco y la campaña comparten los controles de revisión.
- La edición de un archivo `MAAI.html` se genera con `node scripts/pack.cjs`. Pasaron la verificación de igualdad con las fuentes y la integración con `--standalone`.
- Se ejecutaron los scripts en el orden de index.html, con Canvas 2D real en Node, un entorno simulado de eventos y reloj controlado. Se completó La orilla y se llegó a El viento. Se revisaron fotogramas de las escenas, el contacto, el giro, el error, la portada, el cuaderno, los ajustes y el final del capítulo.
- El entorno de esta sesión no permite servir HTTP local ni abrir archivos locales en el navegador integrado. Faltan una partida en navegador real, una prueba de escucha y una prueba en móvil físico. Las pruebas sintéticas no acreditan el aprendizaje ni la diversión.

## Próxima iteración

Revisar el aprendizaje de los errores de distancia durante el giro. Observar si las pistas se pueden retirar y si los jugadores leen la intención de su pareja al cambiar de ritmo.

## Repositorio

GitHub es la fuente de verdad. En esta sesión el directorio Git del clon está montado en solo lectura y partía del commit inicial. Los commits se hicieron directamente en main mediante la integración de GitHub y se verificaron contra el contenido local. Al reanudar, comparar con main antes de interpretar el estado del clon o de hacer un pull sobre archivos sin seguimiento. Conservar cualquier cambio que difiera.
