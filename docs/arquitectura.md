# Arquitectura y comprobación

## Arranque

`index.html` carga scripts clásicos en orden dentro del espacio de nombres `Maai`. La aplicación funciona sin peticiones, paquetes de ejecución ni servidor. `scripts/pack.cjs` integra las mismas fuentes en `MAAI.html`. Los parámetros `?v=ai1` de los scripts actualizados distinguen las versiones en la caché HTTP. El empaquetador y la prueba local leen el archivo sin el parámetro. Editar el original y volver a generar el archivo de distribución. Los dos formatos pueden tener almacenes independientes según el navegador y la ruta.

| Área | Archivos en src | Responsabilidad |
| --- | --- | --- |
| Muelle | tide.js, echo.js | Posiciones, ritmos, entrada de tori, contacto como uke y respuesta de la pareja en Dos aguas. |
| Pabellón | wave.js | Gestos, lectura de dirección y altura, recuperación, amagos y secuencias de Ola libre. |
| Estanque | trail.js | Geometría plana, pivote, curva común, deshacer, archivo por distancia y comparación de dos vueltas. |
| Movimiento de Ikkyo | rig.js, ikkyo.js | Vectores, interpolación por tramos, cinemática de dos segmentos, contactos, lateralidad y poses de referencia. |
| Dibujo de Ikkyo | relief.js, kimono.js, tatami.js | Profundidad, iluminación por paleta, volúmenes de ropa y manos, proyección ortográfica y cámara. |
| Laboratorio | study.js, lab.js, notes.js | Tiempo, cámara, fases, guías, ensayo, notas locales y exportación. |
| Sesión | game.js | Rutas, acciones compartidas, reducción del tiempo en pasos de hasta 1/120 s y guardado. |
| Revisión | replay.js | Hasta 120 muestras de juego y selección del momento clave por modalidad. Sin grabar imágenes ni al jugador. |
| Arte del muelle | pixel.js, bay.js, actors.js | Primitivas enteras, paisajes por paleta, agua, figuras y manos compartidas. |
| Otras escenas | pavilion.js, ukemi.js, pond.js, garden.js | Tatami y figuras de La ola. Escenario, proyección, figuras y comparación cenital de La estela. |
| Interfaz | ui.js, paint.js | Glifos originales, rótulos, menús y regiones activas en coordenadas 512 × 288. |
| Navegador | main.js, sound.js | Eventos, escala del puntero, foco, pantalla completa, animación y síntesis tras el primer gesto. |

El bucle limita el intervalo de una actualización a 100 ms. Al perder el foco se vacían los controles y se entra en pausa. Si se estaba girando, hay que mantener de nuevo la acción. El progreso `maai.sea.1` solo conserva preferencias, mejores marcas, capítulos completados y lado de la práctica. Si falla el acceso a localStorage la sesión sigue en memoria.

Dos aguas se inicia con `new Tide("duet", options)`. El desbloqueo se calcula a partir de los capítulos completados. El campo opcional `duet` del guardado contiene el récord entre 0 y 4 o `null` si la práctica está pendiente. Las partidas anteriores se pueden cargar sin migración. El motor conserva durante cada intento si se llegó a pisar el aro. A 172 píxeles de la luz, la pareja elige su respuesta una vez. El otro ritmo queda pendiente tras el primer acierto. Los reintentos respetan esta decisión.

### La ola

`new Wave(options, free, side)` lee una secuencia por ronda. Cada entrada combina un sentido relativo a la postura, una altura, una duración y un posible amago. El personaje cambia de lado después de la rodada hacia delante. `flow` traduce el sentido a una dirección de pantalla. El botón Ukemi combina dirección y acción. Para teclado se admiten hasta 135 ms de simulación para completar la combinación si Espacio llega primero. En pausa se descarta cualquier combinación pendiente.

La escuela usa seis gestos y la práctica libre baraja dos conjuntos de cuatro. Reiniciar o cambiar de lado conserva la secuencia. Otra ronda vuelve a sortearla. Los campos opcionales `school` y `free` admiten de 0 a 6 y de 0 a 8 grullas respectivamente. `null` distingue una práctica pendiente de una completada sin grullas. Esta última también permite avanzar.

### La estela

Se simula sobre un plano con el origen en el centro del estanque. `pond.screen` proyecta a `(256 + x, 151 + 0.61y)`. El puntero pasa de coordenadas CSS a píxeles lógicos y después por la inversa `pond.world`. El teclado trabaja en el plano. Las diagonales se normalizan.

En la entrada, uke avanza en proporción al camino recorrido por tori. El punto de cruce se calcula dentro del paso para que el resultado sea estable a distintas frecuencias. Los aros se recalculan por bisección desde la posición actual. Para pasar, tori debe haber avanzado al menos 45 unidades y quedar a entre 31 y 57 del eje de uke. El pivote dura 0,61 s y conserva un apoyo fijo. A continuación se controla el centro compartido, con un radio mínimo de giro de 31. Los dos personajes deben permanecer dentro del tablero. Los umbrales son unidades del juego.

Al deshacer se recorta la lista de posiciones del intento. El pivote se atraviesa entero. Repetir costado en Otra orilla permite volver al inicio de esa entrada sin sumar un fallo. Al completar una ruta, se guardan en memoria dos trazos en coordenadas rotadas media vuelta, uno de entrada y otro del centro compartido. Se conservan el costado relativo y la distancia recorrida desde el giro. Al cruzar de nuevo se sustituye la ronda anterior. No hay un historial creciente. El almacenamiento local solo recibe los récords independientes `trail` y `opposite`, de 0 a 5 o `null`.

### Revisión

En el muelle y el pabellón se muestrea a 24 Hz y se incluyen los cambios de fase y las primeras oportunidades de actuar entre muestras. Se omiten las esperas detenidas por la ayuda. En La estela se conserva el avance por distancia con una contribución del ángulo del pivote. Las pausas de observación no consumen el archivo.

| Práctica | Salto con C |
| --- | --- |
| Campaña | Primera entrada o primer giro válido de la fase final |
| Dos aguas | Primera reacción de uke |
| El eco | Última transición de contacto |
| La ola | Primer apoyo disponible o indicación de paso o descenso |
| La estela y Otra orilla | Inicio del pivote o final de la entrada fallida |
| Comparar curvas | Llegada de la primera luz a la última flor |

Si la oportunidad aún no existía, se muestra el último instante disponible. El visor no modifica el intento. La comparación toma las dos curvas de luz desde el final de cada pivote y las orienta como en la segunda vuelta. Interpola por la longitud acumulada en el suelo, con una misma velocidad para ambas. El círculo a escala muestra los dos ejes sin compresión. La barra permite buscar una distancia cualquiera. Con movimiento reducido se abre en pausa.

### Laboratorios de Ikkyo

La portada y los enlaces `#ai-hanmi` y `#ikkyo` crean una instancia de `Study` con las preguntas y los encuadres de Ai hanmi o Gyaku hanmi. La revisión empieza en pausa. En Ai hanmi se puede abrir un fotograma concreto con `#ai-hanmi/F058`. Una vista predefinida se puede compartir con el fotograma, por ejemplo `#ai-hanmi/F134/lateral`. Las otras terminaciones son `perfil`, `frontal` y `cenital`. La vista oblicua usa la dirección sin sufijo. La dirección se actualiza al pausar sin añadir entradas al historial ni incluir comentarios, lado, ampliación, guías o ángulos libres. Cambiar de enlace respeta una nota abierta, el ensayo y una partida en curso. El modo lento de Ajustes selecciona 0,5× como velocidad inicial. El reloj avanza a 30 fotogramas por segundo entre F000 y F324. El modo Por fases se detiene en la siguiente marca aunque un paso de reloj la cruce. Un bucle de fase va desde su inicio hasta el comienzo de la siguiente.

`pose(frame, mirror, ai = false)` reconstruye los dos esqueletos sin depender de un estado anterior. X representa la línea inicial de ataque, Y la altura y Z la derecha inicial de tori. La unidad es el centímetro del modelo. Las curvas interpolan objetivos de pelvis, pies y manos. Rodillas y codos se resuelven con longitudes constantes. Durante la incorporación se proyecta la rodilla de apoyo hacia su punto en el tatami. El cambio de lado refleja la geometría e intercambia las extremidades. La cámara ajusta el encuadre general sobre posiciones cercanas a la actual. Al acercarse sigue el antebrazo de uke o el centro de las dos caderas cerca del suelo.

Las pistas de entrada de `aiEntry` sustituyen los intervalos correspondientes antes de interpolar la curva completa. Las poses de referencia se construyen sobre el brazo izquierdo de uke. La reflexión para Ai hanmi permite que, en las dos guardias, tori ofrezca por defecto la derecha. `toriSide` y `ukeSide` identifican las extremidades del agarre inicial y sirven de referencia a los dedos, las guías, la cámara y el aviso de entrada. El visor separa las muestras de cámara y las imágenes de las dos variantes.

En Ai hanmi la mano libre alcanza el codo al elevar el brazo. La mano agarrada toma el control de la muñeca de uke entre F056 y F064. La trayectoria del codo forma un arco continuo hasta el descenso. El segundo irimi en F114 lleva al control de pie de F134. El pie que estaba delante conserva la punta apoyada hasta la llegada del otro. El arco del codo y el avance de las caderas mantienen los dos contactos desde Ikkyo hasta la inmovilización. Ambas variantes vuelven a coincidir desde F169 para el mismo brazo de uke.

`plantKnee` conserva la rodilla del lado libre cerca de un punto fijo mientras la pelvis baja. `extendLeg` alinea el muslo y la pantorrilla de la pierna opuesta con la horizontal y traslada el pie con el tobillo. La rotación de los hombros alrededor de la columna permite acercarse al tatami sin inclinar la pelvis. Con la mano plantada, `plantElbow` obtiene un objetivo para el codo al cortar las esferas de alcance de brazo y antebrazo con un plano horizontal a la altura del apoyo. La altura de los centros tiene en cuenta el volumen de la ropa y la mano. Entre F132 y F139, tori sigue erguido y la pierna elevada de uke se mantiene paralela al suelo. El descenso de tori empieza en F140.

La vista oblicua de Ai hanmi acompaña el giro entre F080 y F114 y recupera su orientación inicial entre F143 y F180. El ajuste Movimiento reducido mantiene un ángulo fijo. Perfil, Lateral, Frontal, Cenital y la órbita manual también conservan su orientación. Con la vista Lateral se pueden comprobar la mano libre, el codo y la rodilla de apoyo.

La guía Contacto combina el cierre o avance de la mano con la distancia entre centros. En Gyaku hanmi puede mostrar ambas muñecas durante la transferencia. En Ai hanmi cambia de la muñeca de tori a la de uke en F060. Rastro proyecta los últimos 45 intervalos del brazo de uke desde el ángulo actual. Los apoyos se representan por proximidad al suelo, sin calcular fuerzas. Para ajustar el movimiento hay que editar las pistas de `ikkyo.js`, recorrer ambos lados y comprobar nuevamente las distancias. El dibujo de las prendas puede solaparse en ciertas vistas aunque se cumplan los límites del esqueleto.

El ensayo usa una instancia separada de `Rehearsal`. Las pausas son F037, F064, F108 y F151. La prioridad es respetar el orden de las cuatro entradas y permitir un nuevo intento tras equivocarse. La prueba de una tecla solo está disponible al completar las dos pasadas y acepta la pulsación con el reloj en marcha desde F033 hasta F042, ambos incluidos. Una pulsación mantenida no cuenta de nuevo. Salir del ensayo restaura el visor y elimina ese progreso temporal. El laboratorio no otorga capítulos ni modifica la estructura de `maai.sea.1`.

Las notas de Gyaku hanmi siguen en `maai.ikkyo.notes.1`. Ai hanmi usa `maai.ikkyo.ai.notes.1`. Cada lista identifica fotograma, lado, vista, giro, elevación, ampliación y guía. Se comprueban los límites al cargar. Si una nueva vista desplaza el índice de una anterior, se recupera el encuadre guardado por sus ángulos. La cámara libre permite reconstruir la antigua vista oblicua de F134. La búsqueda de una nota de Ai hanmi admite que haya cambiado el nombre de la fase. El texto se presenta como texto plano. Si falla el guardado se mantiene una copia en memoria y se avisa al instructor. El botón de descarga genera `MAAI-ikkyo-revision.txt` o `MAAI-ikkyo-ai-hanmi.txt` localmente, según el laboratorio abierto. La aplicación no transmite notas.

## Reproducir las pruebas

Desde la raíz, con Node 24 y sin paquetes para las reglas y el empaquetado.

```sh
node --test --test-isolation=none tests/*.test.cjs
node scripts/pack.cjs
node scripts/pack.cjs --check
```

La integración gráfica opcional usa el paquete de desarrollo `@napi-rs/canvas`. Para disponer de él en una carpeta temporal sin cambiar la instalación del juego en Linux o macOS se puede usar lo siguiente.

```sh
deps=$(mktemp -d)
npm install --prefix "$deps" @napi-rs/canvas@0.1.100
export NODE_PATH="$deps/node_modules"
mkdir -p "$deps/fuentes" "$deps/distribucion"
MAAI_FRAMES="$deps/fuentes" node tests/canvas.cjs
MAAI_FRAMES="$deps/distribucion" node tests/canvas.cjs --standalone
diff -qr "$deps/fuentes" "$deps/distribucion"
```

La variable opcional `MAAI_FRAMES` guarda PNG en un directorio ya creado. La semilla de prueba de Ola libre vale 1604 por defecto y se cambia con `MAAI_SEED`. El juego distribuido usa su propio sorteo. Para trabajar solo el estanque se puede ejecutar `node tests/canvas.cjs --trail`. La integración ejecuta los scripts de entrada y el lienzo con eventos simulados. La composición CSS, la política de audio y los dispositivos de entrada físicos se comprueban por separado.

Para revisar solo las capturas de ambos laboratorios se puede usar `node tests/canvas.cjs --lab`, también con `--standalone`. La prueba opcional de navegador usa Playwright y Chromium. Con el directorio temporal anterior y un Chromium disponible en el sistema, ejecutar lo siguiente.

```sh
npm install --prefix "$deps" playwright@1.62.1
CHROMIUM=$(command -v chromium) node tests/lab-browser.cjs
```

Por defecto el navegador recibe copias locales de `MAAI.html` para teclado e `index.html` con sus scripts para tacto emulado. Definir `MAAI_URL` con una dirección HTTP completa, sin fragmento, para comprobar un servidor real. `MAAI_FRAMES` guarda las capturas de la prueba. Se comprueban los enlaces, la separación de las anotaciones, su exportación, restauración y borrado, el acceso denegado al almacenamiento y la salida sin progreso en la campaña.

Para generar el vídeo de Ai hanmi sin audio con Node, Canvas y FFmpeg, ejecutar desde la raíz en una terminal que admita tuberías binarias. Para Gyaku hanmi, omitir `--ai` y cambiar el nombre del archivo de salida.

```sh
node scripts/film.cjs --ai | ffmpeg -f rawvideo -pix_fmt rgba -s 400x225 -framerate 30 -i pipe:0 \
  -vf scale=1600:900:flags=neighbor -c:v libx264 -preset fast -crf 15 \
  -pix_fmt yuv420p -movflags +faststart Ikkyo-Ai-Hanmi.mp4
```

Ai hanmi genera 2.296 fotogramas y Gyaku hanmi conserva 2.120. Primero se ve la secuencia a ritmo normal, después la revisión a 0,5× con una pausa de tres segundos en cada marca y por último el otro lado a velocidad normal. Los números de fotograma corresponden al visor.

## Prueba manual pendiente

- Revisar la secuencia de Ikkyo con el instructor siguiendo [las marcas de cada variante](aikido.md#katatedori-ikkyo-omote). Probar el teclado físico y los controles en un teléfono real. Revisar el espacio que ocupa el teclado táctil al escribir una observación.
- Abrir el archivo autónomo sin red. Confirmar escala nítida en escritorio y en móvil en horizontal.
- Completar La orilla con teclado y luego con el botón táctil, manteniéndolo al salir de su área. Pausar en mitad del giro y reanudar.
- Escuchar el gong inicial, las señales de distancia y la resolución musical. Alternar M y comprobar que el silencio se conserva al recargar.
- Fallar un giro, revisar con R, recorrer fotogramas, volver y corregir el intento. Completar El eco desde el otro lado.
- Tras el final, entrar en Dos aguas. Alternar el momento del primer paso. Usar R y después C o pulsar el rombo verde para revisar la decisión de la pareja.
- En La ola, alternar puntero y teclado. Probar un paso, la recuperación hacia atrás y la rodada. Soltar antes, revisar el error, completar seis gestos y comprobar que se abre Ola libre.
- En La estela, tocar uno de los aros y apuntar a la flor después del giro. Repetir con diagonales. Deshacer un paso y después el pivote. Perder el foco durante un arrastre y verificar que no queda un destino activo.
- En Otra orilla, repetir un costado, deshacer, probar el opuesto y terminar los cinco recorridos. En Comparar curvas, recorrer los cinco pares, pulsar C, arrastrar la barra y regresar al resultado.
- Comprobar la persistencia al recargar desde la misma ruta. Verificar el aviso cuando el almacenamiento no esté disponible.
