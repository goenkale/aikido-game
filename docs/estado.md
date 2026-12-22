# Estado · 22 de diciembre de 2026

**MAAI · Entre mareas** incluye dos laboratorios experimentales de Ikkyo Omote en [goenkale/aikido-game](https://github.com/goenkale/aikido-game). El trabajo actual se centra en [Ai hanmi](https://goenkale.github.io/aikido-game/#ai-hanmi). Se conserva la animación de [Gyaku hanmi](https://goenkale.github.io/aikido-game/#ikkyo) de `d306c1f`. [MAAI.html](../MAAI.html) es el juego completo en un archivo. [index.html](../index.html) carga las mismas fuentes sin empaquetar. Leer primero [AGENTS.md](../AGENTS.md). Para jugar, ver la [guía](../README.md). Para reconstruir y probar, seguir [arquitectura](arquitectura.md).

## Qué se puede jugar

| Escena | Qué decide el jugador | Acceso |
| --- | --- | --- |
| Ai hanmi · Ikkyo Omote | Revisar el agarre cruzado, las dos entradas, el control de pie y el descenso. Ensayar cuatro acciones y, tras repetirlas de memoria, una entrada con la tecla 1. | Ai hanmi en la portada o abrir con `#ai-hanmi` |
| Gyaku hanmi · Ikkyo Omote | Revisar el agarre, el atemi, el corte y el relevo de manos. Conserva su ensayo y sus notas. | Gyaku hanmi en la portada o abrir con `#ikkyo` |
| Muelle | Como tori, cambia la distancia, entra y acompaña el giro. Tres capítulos y 15 encuentros. El final muestra el saludo y la bahía iluminada. | Comenzar |
| El eco | Como uke, corrige el paso para mantener el contacto durante cinco tramos. | Portada |
| Dos aguas | El momento de pisar el reflejo provoca una pausa o una aceleración. Se necesitan ambos ritmos para cada par de faroles. | Al completar la campaña |
| La ola | Como uke, distingue un paso de una recepción, sigue la dirección y reconoce la recuperación del apoyo. Seis gestos con demostración. | Portada |
| Ola libre | Ocho gestos barajados con amagos. Se puede invertir el lado conservando la secuencia. | Al completar La ola, incluso sin grullas |
| La estela | Decide el ángulo de entrada y guía la luz entre los dos por cinco recorridos de una a tres flores. Se puede deshacer hasta antes del pivote. | Portada |
| Otra orilla | Repite los cinco recorridos por el costado opuesto. Los pétalos recuerdan la vuelta anterior. | Resultado de La estela |
| Comparar curvas | Superpone la parte compartida de las dos vueltas a la misma escala y velocidad. C detiene ambas luces en la primera llegada. | Resultado de Otra orilla |

Hay controles de teclado y de puntero, ayuda adaptable, ritmo lento, movimiento reducido, diez páginas de cuaderno, música sintetizada y guardado local. R revisa la última jugada y C salta al momento clave. En el estanque se revisa el avance por el suelo y se omiten los intervalos sin caminar. La comparación de curvas y la repetición duran solo la sesión. Los récords se guardan por separado.

## Revisión del instructor pendiente

En **Ai hanmi**, la corrección del instructor se concentra en el paso de la pierna de atrás en [F114](https://goenkale.github.io/aikido-game/#ai-hanmi/F114), el [control a la altura de la cadera](https://goenkale.github.io/aikido-game/#ai-hanmi/F134) y el descenso posterior en [F151](https://goenkale.github.io/aikido-game/#ai-hanmi/F151). En [F134 de lado](https://goenkale.github.io/aikido-game/#ai-hanmi/F134/lateral) comprobar la pierna elevada y el apoyo de la rodilla, el codo y la palma. Para el agarre derecho se ha elegido el apoyo sobre la rodilla izquierda de uke. Falta confirmar ese lado y el ritmo del paso con el instructor.

Para revisar la preparación, comparar el [agarre en F037](https://goenkale.github.io/aikido-game/#ai-hanmi/F037), el [paso y la elevación en F058](https://goenkale.github.io/aikido-game/#ai-hanmi/F058), el [desequilibrio en F075](https://goenkale.github.io/aikido-game/#ai-hanmi/F075) y el [giro en F099](https://goenkale.github.io/aikido-game/#ai-hanmi/F099). Uke toma con la derecha la muñeca derecha de tori. Con L se revisa el lado izquierdo. La vista Perfil con Manos y Contacto permite ver cómo la mano libre alcanza el codo.

[Ai hanmi tiene diez marcas y Gyaku hanmi conserva ocho](aikido.md#katatedori-ikkyo-omote). Los dos visores ofrecen velocidad reducida, cámara libre y guías. Cada movimiento dura 10,8 segundos. El ensayo se reinicia al volver al visor. Las notas se guardan por separado y la descarga de Ai hanmi se llama `MAAI-ikkyo-ai-hanmi.txt`.

La próxima revisión debe recoger las observaciones del instructor sobre Ai hanmi. La revisión de Gyaku hanmi queda en pausa. El desbloqueo persistente y el uso de 1 en la campaña quedan pendientes de esa validación. El estado de la campaña anterior sigue siendo compatible.

## Verificación de esta entrega

- Pasaron **87 pruebas** con Node 24.22.3. Cubren las reglas, el cambio de lado y ritmo, las ayudas, la compatibilidad con partidas anteriores, la pausa, las repeticiones, el guardado y las llamadas a un doble de Web Audio. La comprobación de audio detecta parámetros inválidos, fuentes sin fin y fallos al silenciar.
- Se muestrearon los esqueletos a intervalos de un cuarto de fotograma para comprobar las longitudes de los segmentos, las alturas, los apoyos y la continuidad. Se comprobaron también ambas lateralidades, el relevo de manos, el espacio respecto al brazo de uke, la recuperación sobre una rodilla, las pausas, los bucles y los límites de la ventana de entrada.
- Se compararon 2.594 poses de Gyaku hanmi con `9f5bf9b` en ambos lados. Los valores y las siete capturas coinciden. En Ai hanmi se conservan las 1.844 poses muestreadas hasta F075 y a partir de F169. Se verificaron el paso de la pierna trasera, la continuidad de las dos manos, la altura de la cadera, la pierna horizontal de uke, los contactos del codo y la rodilla y la orientación de palma y dedos. La prueba de cámara recorre cinco vistas en Ai hanmi y cuatro en Gyaku hanmi por ambos lados.
- En Chromium 156 con Playwright 1.62.1 se abrió la edición autónoma con teclado y ratón y la edición de fuentes con tacto emulado en horizontal. Se guardó una nota, se recuperó su vista después de recargar, se probó la descarga en escritorio y se comprobó el borrado y su cancelación. Al cambiar de laboratorio se comprobó la separación de los comentarios tanto en el almacenamiento local como en memoria si se denegaba el acceso. También se abrieron enlaces a las diez marcas de Ai hanmi y a la vista Lateral de F134. Se recuperaron y editaron notas de F134 generadas con `9f5bf9b`, con sus ángulos originales. En los dos laboratorios se completó el ensayo con un error de secuencia, una entrada anticipada, otra tardía y un acierto. Se comprobó el regreso al mismo encuadre y que el ensayo no escribiera en la partida. Se comprobó que la navegación entre enlaces respeta una nota en edición.
- Se ejecutaron las dos ediciones en Node con Canvas 2D real mediante `@napi-rs/canvas` 0.1.100, eventos de navegador simulados y reloj controlado. Se completaron la campaña y despedida, Dos aguas, El eco, La ola, Ola libre, La estela y Otra orilla. También se recorrió la comparación. Los 103 fotogramas de prueba de las dos ediciones fueron idénticos con la misma semilla. Se inspeccionaron escenas, controles, caídas, errores y repeticiones. [Arte](arte.md) registra el origen de las capturas.
- La integración lee los píxeles de los hakama para medir la separación en la campaña, la flecha de las manos y el destello de apoyo en Ola libre y el centro de la flor encendida en el estanque. En la versión de partida se probó también la edición autónoma con otra secuencia de Ola libre, con semilla 4447.
- El estanque se completó con teclado y destinos de puntero, desde ambas orientaciones y a dos ritmos, a 20, 30, 60 y 120 Hz. Otra prueba recorre las 32 combinaciones de costados con tres vueltas por combinación, 480 recorridos en total, variando el intervalo entre fotogramas. Comprueba que cada vuelta invierte el costado anterior.
- En la primera pareja de Dos aguas, a 120 pasos por segundo y ritmo normal, pisar el reflejo al inicio abrió la entrada a los 2,633 s. Esperar la aceleración y después caminar al centro la abrió a los 1,625 s. Son tiempos de la simulación.
- El vídeo de revisión de Ai hanmi generado con `node scripts/film.cjs --ai` y FFmpeg se decodificó completo. Tiene 2.296 fotogramas a 30 fps en 1600 × 900. Se inspeccionaron las pausas, el plano de manos, la vista cenital y el cambio de lateralidad.
- `node scripts/pack.cjs --check` comprueba la igualdad de las fuentes y el archivo autónomo. Tras cualquier edición del juego, regenerar el archivo y repetir las pruebas.

## Límites y prioridades

1. **Validación y dispositivos.** Revisar Ikkyo con el instructor antes de ampliar el repertorio. La comprobación de Chromium usó HTTP. La política del navegador gestionado bloqueó el protocolo `file:`. Quedan pendientes la apertura directa desde disco en un navegador personal, la prueba en móvil físico y la escucha de la mezcla con altavoces y auriculares. Ver el recorrido manual de [arquitectura](arquitectura.md).
2. **Lectura corporal.** Contrastar apoyos y contactos con un instructor. Comprobar si se distingue el paso del descenso antes de mostrar la pista y si se entiende el cambio de lado después de la rodada. Los gestos son convenciones del juego. Ver [fundamentos y fuentes](aikido.md).
3. **Decisiones y transferencia.** Observar si un principiante resuelve el tercer recorrido al desaparecer los aros y si un practicante puede prever qué curva necesitará en la otra vuelta. Escuchar cómo explican el efecto del primer paso en Dos aguas. Comprobar si mirar la repetición modifica la siguiente decisión. Los resultados automáticos no acreditan diversión ni aprendizaje.
4. **Estanque.** Probar una variación de la trayectoria de uke que se pueda anticipar por los hombros. Medir si el jugador mira a la pareja o solo sigue la línea azul. Mantener recuperable la versión estable y comparar la variante con los cinco recorridos actuales. Ver [visión](vision.md).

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
| 4ad2b44 | Versión de partida anterior al laboratorio |
| 7dc5bdf | Esqueleto y primera secuencia de Ikkyo |
| 033e6a6 | Proyección del tatami y dibujo de la pareja |
| ab64adc | Contacto de dedos y separación de rodillas |
| 76c6fdb | Visor interactivo, notas y ensayo de una tecla |
| 208dff4 | Recuperación de ambos sobre una rodilla |
| 5ddd206 | Etiquetas de contacto, medida de entrada y pruebas de navegador |
| ba57e34 | Generador de vídeo para revisión |
| d306c1f | Primera revisión de Gyaku hanmi a partir de las notas del instructor |
| 55eea7a | Laboratorio de Ai hanmi, enlaces a fotogramas, anotaciones independientes y pruebas |
| f547fbe | Grabación de la revisión de Ai hanmi |
| 9f5bf9b | Primer borrador de Ai hanmi antes de la corrección del segundo irimi |
| 6b0a51f | Irimi con la pierna de atrás, control de pie, apoyos de uke, vista lateral y diez marcas de Ai hanmi |

Para continuar, recoger las correcciones del instructor sobre Ai hanmi. Volver a generar `MAAI.html` y el vídeo de revisión al cambiar la coreografía.

## Primera revisión del instructor

El instructor confirmó el agarre de F037 para gyaku hanmi. La primera revisión conserva ese agarre e incorpora el atemi, el corte descendente y el relevo posterior de manos. Quedan por validar la dirección del codo y la orientación de la cadera durante el giro. La validación de F037 corresponde solo a Gyaku hanmi. La propuesta de Ai hanmi está pendiente de revisión completa.
