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

La tipografía de píxeles, la marca MAAI, el sello y los iconos se trazan en `src/ui.js`. Las notas, las cuerdas sintetizadas, la campana y el ruido filtrado de las olas se generan en `src/sound.js` con Web Audio. No se distribuyen archivos de fuentes, muestras musicales ni grabaciones de terceros. La portada del README es una captura del propio lienzo.
