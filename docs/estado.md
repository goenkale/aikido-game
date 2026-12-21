# Estado · 21 de diciembre de 2026

**MAAI · Entre mareas** está en la rama `main` de [goenkale/aikido-game](https://github.com/goenkale/aikido-game). [MAAI.html](../MAAI.html) es el juego completo en un archivo. [index.html](../index.html) carga las mismas fuentes sin empaquetar. Leer primero [AGENTS.md](../AGENTS.md). Para jugar, ver la [guía](../README.md). Para reconstruir y probar, seguir [arquitectura](arquitectura.md).

## Qué se puede jugar

| Escena | Qué decide el jugador | Acceso |
| --- | --- | --- |
| Muelle | Como tori, cambia la distancia, entra y acompaña el giro. Tres capítulos y 15 encuentros. El final muestra el saludo y la bahía iluminada. | Comenzar |
| El eco | Como uke, corrige el paso para mantener el contacto durante cinco tramos. | Portada |
| Dos aguas | El momento de pisar el reflejo provoca una pausa o una aceleración. Se necesitan ambos ritmos para cada par de faroles. | Al completar la campaña |
| La ola | Como uke, distingue un paso de una recepción, sigue la dirección y reconoce la recuperación del apoyo. Seis gestos con demostración. | Portada |
| Ola libre | Ocho gestos barajados con amagos. Se puede invertir el lado conservando la secuencia. | Al completar La ola, incluso sin grullas |
| La estela | Decide el ángulo de entrada y guía la luz entre los dos por cinco recorridos de una a tres flores. Se puede deshacer hasta antes del pivote. | Portada |
| Otra orilla | Repite los cinco recorridos por el costado opuesto. Los pétalos recuerdan la vuelta anterior. | Resultado de La estela |
| Comparar curvas | Superpone la parte compartida de las dos vueltas a la misma escala y velocidad. C detiene ambas luces en la primera llegada. | Resultado de Otra orilla |

Hay controles de teclado y de puntero, ayuda adaptable, ritmo lento, movimiento reducido, diez páginas de cuaderno, música sintetizada y guardado local. R revisa la última jugada y C salta al momento clave. En el estanque se revisa el avance por el suelo y se omiten los intervalos sin caminar. La comparación de curvas y la repetición duran solo la sesión. Los récords se guardan por separado.

## Verificación de esta entrega

- Pasaron **62 pruebas** con Node 24.24.0. Cubren las reglas, el cambio de lado y ritmo, las ayudas, la compatibilidad con partidas anteriores, la pausa, las repeticiones, el guardado y las llamadas a un doble de Web Audio. La comprobación de audio detecta parámetros inválidos, fuentes sin fin y fallos al silenciar.
- Se ejecutaron las dos ediciones en Node con Canvas 2D real mediante `@napi-rs/canvas` 0.1.100, eventos de navegador simulados y reloj controlado. Se completaron la campaña y despedida, Dos aguas, El eco, La ola, Ola libre, La estela y Otra orilla. También se recorrió la comparación. Los 80 fotogramas de prueba de las dos ediciones fueron idénticos con la misma semilla. Se inspeccionaron escenas, controles, caídas, errores y repeticiones. [Arte](arte.md) registra el origen de las capturas.
- La integración lee los píxeles de los hakama para medir la separación en la campaña, la flecha de las manos y el destello de apoyo en Ola libre y el centro de la flor encendida en el estanque. Se probó también la edición autónoma con otra secuencia de Ola libre, con semilla 4447.
- El estanque se completó con teclado y destinos de puntero, desde ambas orientaciones y a dos ritmos, a 20, 30, 60 y 120 Hz. Otra prueba recorre las 32 combinaciones de costados con tres vueltas por combinación, 480 recorridos en total, variando el intervalo entre fotogramas. Comprueba que cada vuelta invierte el costado anterior.
- En la primera pareja de Dos aguas, a 120 pasos por segundo y ritmo normal, pisar el reflejo al inicio abrió la entrada a los 2,633 s. Esperar la aceleración y después caminar al centro la abrió a los 1,625 s. Son tiempos de la simulación.
- `node scripts/pack.cjs --check` comprueba la igualdad de las fuentes y el archivo autónomo. Tras cualquier edición del juego, regenerar el archivo y repetir las pruebas.

## Límites y prioridades

1. **Navegador y sonido.** Este entorno no permitió abrir el juego en un navegador real ni servir HTTP local. Ejecutar el recorrido manual de [arquitectura](arquitectura.md) en escritorio y en un móvil físico. Revisar la composición CSS, la zona útil en horizontal, la captura del puntero, la persistencia desde archivos locales y la mezcla de audio con altavoces y auriculares.
2. **Lectura corporal.** Contrastar apoyos y contactos con un instructor. Comprobar si se distingue el paso del descenso antes de mostrar la pista y si se entiende el cambio de lado después de la rodada. Los gestos son convenciones del juego. Ver [fundamentos y fuentes](aikido.md).
3. **Decisiones y transferencia.** Observar si un principiante resuelve el tercer recorrido al desaparecer los aros y si un practicante puede prever qué curva necesitará en la otra vuelta. Escuchar cómo explican el efecto del primer paso en Dos aguas. Comprobar si mirar la repetición modifica la siguiente decisión. Los resultados automáticos no acreditan diversión ni aprendizaje.
4. **Próxima iteración.** Probar una variación de la trayectoria de uke que se pueda anticipar por los hombros. Medir si el jugador mira a la pareja o solo sigue la línea azul. Mantener recuperable la versión estable y comparar la variante con los cinco recorridos actuales. Ver [visión](vision.md).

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
| 1e5bea7 | Dos aguas y reglas iniciales de La ola |
| f00b24d | Pabellón, La ola y Ola libre integrados en la entrega jugable |
| 7ff03cb | Simulación del estanque, pruebas y fundamentos |
| c390a98 | Primera versión jugable de La estela |
| a839ea5 | Otra orilla, estela anterior y comparación de distancias |
| 4f3b4e6 | Repetición de pasos y avisos según el control utilizado |
| 00c7aec | Visor interactivo de las cinco parejas de curvas |

GitHub es la fuente de verdad. El directorio Git del clon de esta sesión está montado en solo lectura y partía de `0eda927`. Los commits se hicieron directamente en main mediante la integración de GitHub. Al reanudar, comparar con main antes de interpretar el estado del clon o de hacer un pull sobre archivos sin seguimiento. Conservar cualquier cambio que difiera.
