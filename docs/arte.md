# Dirección artística y procedencia

Un muelle entre dos orillas, con el sol a punto de tocar las montañas. La luz cálida de los faroles es el vínculo visual entre las tres horas de la bahía. El rojo de las hojas reaparece en el lazo de quien juega. El blanco de la chaqueta permite seguir su silueta incluso al invertir los lados.

- Lienzo de 512 × 288. Centrar con proporción 16:9 y escalar sin filtrado. La cámara mira de lado y desde algo de altura para leer los pies.
- El paisaje separa cielo, cordilleras, arbolado, población, muelle y agua. Los grupos de hojas, tejados y vetas usan semillas fijas. El movimiento de la superficie, los pájaros, el viento y las luces se dibujan por separado.
- Las figuras tienen paletas propias, sombras, pliegues de hakama, manos, distintas cabezas y apoyos. Las poses cambian según el desplazamiento y la relación de las dos figuras. Durante el giro se exagera la perspectiva para separar las siluetas.
- Todo el dibujo es código original de este proyecto. Ver `src/pixel.js` para las primitivas, `src/bay.js` para la escena y `src/actors.js` para las figuras. Sin imágenes, fuentes de sprites ni paquetes artísticos importados.
- Los fotogramas de prueba se generan fuera del juego. No es necesario instalar bibliotecas gráficas en el navegador.

## Interfaz, luz y sonido

La cuarta paleta de El eco cambia el arce a verde y el cielo a azul claro para distinguir el cambio de papel desde el primer fotograma. En la despedida vuela una pareja de grullas de papel más las obtenidas en las mejores partidas de cada capítulo. El saludo baja las manos y acerca los pies de los dos personajes.

Dos aguas se reconoce por la luna creciente, las luciérnagas y el reflejo verde en el muelle. Las luces del marcador van por parejas. Al frenar, el personaje se incorpora y suenan dos notas descendentes. Al acelerar, adelanta el hombro y las notas ascienden en un intervalo de tiempo más corto. La señal se puede leer con el audio desactivado.

La tipografía de píxeles, la marca MAAI, el sello y los iconos se trazan en `src/ui.js`. Las notas, las cuerdas sintetizadas, la campana y el ruido filtrado de las olas se generan en `src/sound.js` con Web Audio. No se distribuyen archivos de fuentes, muestras musicales ni grabaciones de terceros.

## Pabellón y estanque

En La ola, las puertas abiertas y el tatami mantienen la bahía a la vista. Los travesaños oscuros enmarcan los cerezos. El movimiento de la pelvis, la curva de la espalda, las piernas y las mangas tienen poses propias para el avance y el regreso. Una flecha en las manos anticipa la dirección. El destello en los pies señala cuándo vuelve el apoyo. Ver `src/pavilion.js` y `src/ukemi.js`.

La estela usa una plataforma circular entre dos puentes. El agua, los koi y los reflejos se dibujan por debajo de la tarima. Los faroles de piedra y los arces rojos dan referencias fijas al cambiar la orientación. Las figuras cambian de frente, orden de dibujo y posición de los brazos. Las cintas naranja y azul registran dónde caminó cada cual. El oro sigue el punto compartido y el centro de la siguiente flor queda visible aun si una manga lo tapa.

En Otra orilla, una línea discontinua con pétalos distingue la trayectoria anterior de la actual. Comparar curvas sustituye la perspectiva por una planta circular, con comienzo redondo o romboidal, trazos discontinuos o continuos y flores numeradas. Las formas permiten distinguir los caminos aun sin percibir bien el color. Ver `src/pond.js` y `src/garden.js`.

## Procedencia de las capturas

Las imágenes de esta carpeta se obtienen directamente del juego con `tests/canvas.cjs` en la ejecución completa con semilla de prueba 1604. No se cargan en tiempo de juego.

| Imagen | Fotograma |
| --- | --- |
| portada.png | home |
| dos-aguas.png | pair-review |
| ola.png | wave-roll |
| estela.png | garden-3-2 |
| curvas.png | compare3 |

## Laboratorios de Ikkyo

![Ai hanmi. La mano libre de tori alcanza el codo en F058](ai-detail.png)

En Ai hanmi la vista oblicua inicial sitúa a tori a la izquierda. Perfil muestra desde el lado opuesto la mano que llega al codo. La cámara oblicua sigue el segundo irimi hasta mostrar el paso de tori y las dos manos sobre el brazo de uke. Con movimiento reducido se conserva este último ángulo. Lateral permite observar la otra cara de la acción desde el brazo libre de uke. Las vistas de Gyaku hanmi conservan su orientación original. Al cambiar de lado se invierten las referencias anatómicas, con la misma iluminación y las letras en su sitio.

![Control de pie de tori durante el segundo irimi](ai-control.png)
![Uke en F134 con una rodilla y el antebrazo en el tatami](ai-lateral.png)

En este tramo de Ai hanmi los dedos de tori se curvan alrededor del volumen de la manga para que el agarre del codo siga siendo visible al girar. Uke orienta la palma libre hacia el tatami y abre los dedos. Una sombra bajo la mano y el codo distingue estos contactos de la sombra más tenue del pie que permanece en el aire.

![Gyaku hanmi. Detalle del contacto durante el corte](ikkyo-detail.png)

La pareja se construye a partir de secciones de volumen originales que siguen el esqueleto en el espacio. Los pliegues alternos del hakama, el cruce de la chaqueta, las costuras de las mangas y los dedos se dibujan en la resolución lógica del juego. Un búfer de profundidad decide qué queda por delante según el ángulo. Esto permite cambiar de lado sin invertir la letra ni la iluminación. La pregunta de cada fase y los controles quedan fuera de la escena.

El fondo del pabellón está pintado en el plano de la imagen. Las juntas del tatami, las sombras de los apoyos y los pétalos se proyectan con la cámara. Se mantiene la paleta del juego para reconocer a tori por el lazo y la chaqueta clara y a uke por el azul. Las guías de apoyo diferencian tori en oro y uke en verde, con D e I para los pies. En Contacto y Rastro, el oro sigue la muñeca y el verde el codo.

Las figuras, ropa, animación y escenario se generan con código del proyecto. El programa federativo se consultó para el vocabulario y la comparación técnica descrita en [Aikido](aikido.md#katatedori-ikkyo-omote). No se incluyen sus ilustraciones. Los PNG `ai-hanmi.png` y `ai-detail.png` proceden de `ai-kuzushi` y `ai-detail` en la prueba gráfica. `ai-control.png` y `ai-lateral.png` corresponden a `ai-control` y `ai-lateral` en F134. Se conservan `ikkyo.png` e `ikkyo-detail.png` de Gyaku hanmi. La copia de vídeo usa estas mismas poses, la fuente del juego y tres pasadas de cámara reproducibles con `scripts/film.cjs`.
