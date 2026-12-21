# MAAI · Entre mareas

Una bahía al atardecer. Dos personas sobre un embarcadero. Cada vez que consiguen moverse juntas se enciende otro farol en el agua. La noche que van dibujando es el registro de su práctica.

## El juego que queremos probar

El jugador de blanco decide dónde y cuándo encontrarse con su pareja. Hay dos referencias que se desplazan entre sí, el lugar donde quiere dejar la luz y la distancia que sigue cerrando el compañero. Salir demasiado pronto puede dejar las manos en el aire. Esperar demasiado hace que ambos se estorben. En el giro hay que seguir la dirección de la otra persona y reconocer cuándo vuelven a mirar al mismo lado. Al cambiar de extremo del muelle se invierte la lectura.

Queremos que alguien que desconoce las palabras japonesas encuentre primero una solución con el cuerpo de su personaje y solo después le ponga nombre. Para quien ya practica, el reto será leer cambios de ritmo sin ayudas y conservar la continuidad en ambos sentidos.

### Decisiones

- Vista lateral ligeramente elevada. Permite leer la distancia sobre las tablas, las piernas, los hombros y la orientación de la pareja. Se sacrifican ángulos libres y una dimensión del movimiento.
- Caminar, entrar y girar. Las señales deben estar en las posturas y en el suelo. Sin tiradas de daño, cronómetros de ejecución ni pulsaciones a compás fijo.
- Error localizado y repetición breve. Si sale mal hay que poder ver dónde estaban los dos y cambiar una decisión inmediatamente.
- Primera escena hecha a medida, con agua, luz, arces y figuras animadas por separado. Los faroles transforman el paisaje. Música que responde al encuentro.
- Navegador, Canvas 2D y Web Audio sin servicios ni instalación. Debe poder abrirse el archivo de entrada directamente tras descargar el repositorio.

También se valoraron un rompecabezas de trayectorias por turnos y un juego de dibujar espirales con el puntero. El primero permitía planificar muy bien pero perdía el ritmo del compañero. El segundo premiaba la precisión al copiar una forma incluso sin mirarlo. La escena elegida permite comprobar a pequeña escala si el jugador aprende a mirar a otra persona.

### Dos aguas y la iniciativa

La marcha de la pareja en la campaña se puede memorizar. En la práctica que se abre al final se puede probar qué pasa al cambiar de decisión desde la misma posición inicial. Dentro de cada par se invierten los lados y se conservan la distancia y la marcha de partida. Si llegas pronto al aro, la pareja hace una pausa. Si aún no lo has pisado cuando la pareja alcanza su punto de decisión, acelera. El segundo par tiene un paso inicial más rápido. Se conserva la racha cuando el giro es correcto pero se repite el ritmo anterior.

La repetición permite detenerse justo cuando cambia el paso y volver unos fotogramas para ver dónde estaban los dos. En una prueba con personas, observar si cambian deliberadamente el segundo encuentro y si explican qué hizo reaccionar a la pareja. Esta relación es una regla ficticia de la escena.

### Referencias de diseño

- [Into the Breach, Subset Games](https://subsetgames.com/itb.html). Anticipar la intención ajena da al jugador una decisión antes de que ocurra el encuentro. Aquí interesa insinuarla con la postura en movimiento.
- [Rhythm Doctor, 7th Beat Games](https://store.steampowered.com/app/774181/Rhythm_Doctor/). La economía de controles deja atención disponible para interpretar señales complejas. Aquí el intervalo lo dicta la pareja.
- [Eastward, Pixpil y Chucklefish](https://chucklefish.org/blog/introducing-eastward-by-pixpil/). Contraste entre el detalle del entorno y las zonas de luz que guían la mirada. Usaremos capas de color en dos dimensiones.

No se han incorporado recursos de estas obras. El nombre es provisional.

## Criterio de éxito

Una persona puede completar el primer encuentro sin leer el cuaderno. En el siguiente, al variar la marcha de la pareja, debe poder explicar por qué ha cambiado su entrada. Medir esto exige observar a jugadores. Superar pruebas de código acredita las reglas, no el aprendizaje.

### La estela · Un mismo encuentro visto desde arriba

En el muelle se puede aprender a soltar a tiempo y seguir sin saber por dónde ha pasado la otra persona. En La estela se puede detener la acción antes de entrar, cambiar el ángulo y observar cómo cambia el encuentro. Se consideró dibujar una curva correcta sobre el suelo. Se descartó porque premiaría copiarla. Aquí se puede llegar por ambos lados y la curva posterior depende del lugar donde se encontraron los cuerpos.

Se toma de [SUPERHOT](https://store.steampowered.com/app/322500/SUPERHOT/) la idea de vincular el avance de la escena al movimiento. El motivo en MAAI es poder comparar distancias sin presión. Cuando se deja de caminar se puede observar, incluso en mitad de la curva. El pivote dura un instante y se reproduce solo. Después cambia el punto que se controla. La luz entre las manos debe recorrer las flores en orden y los dos cuerpos siguen arcos de distinto radio. Retroceder unos pasos permite experimentar con otra entrada sin perder los faroles anteriores.

Prueba pedagógica pendiente. En el tercer recorrido, entrar por cada costado y comparar la curva entre las dos flores. Preguntar qué lado elegirían antes de repetirlo con la orientación invertida. Una grulla por sí sola no acredita que se haya entendido la diferencia.
