# MAAI · Entre mareas

![Pantalla de título. Dos aikidokas esperan en un muelle al atardecer](docs/portada.png)

Un pequeño juego de Aikido en pixel art. Dos practicantes encienden los faroles de una bahía al coordinar la entrada y el giro. Tres capítulos, de la puesta de sol a la noche.

## Jugar

Descarga **[MAAI.html](MAAI.html)** y ábrelo en el navegador. El archivo incluye todo el juego. Desde una copia completa del repositorio también puedes abrir [index.html](index.html). No hace falta instalar nada ni conectarse a internet. En móvil se recomienda la orientación horizontal.

1. Elige **Comenzar**. Llevas la chaqueta blanca y el lazo rojo.
2. Pisa el aro de luz. Cuando tu pareja esté cerca, mantén pulsado **Espacio**.
3. Sigue su giro y suelta cuando ambos miréis al mismo lado. Al cambiar de extremo del muelle, vuelve a buscar la luz.

Un encuentro enciende un farol. La precisión de los pies, la entrada y el final puede darte además una grulla. Los dos primeros encuentros esperan tu decisión. Si te atascas, la ayuda vuelve después de dos errores. Puedes desactivarla o bajar el ritmo en Ajustes.

### El eco · Uke

En la portada puedes elegir **El eco** desde el principio. Tú inicias el encuentro. Usa solo las flechas de movimiento y mantén una luz entre las manos de ambos, acercándote o cediendo terreno. Una luz dorada indica una separación estable, el azul pide acercarse y el rojo pide espacio. Las pistas de texto y los gestos también indican qué ocurre. Tras cinco tramos puedes probar desde el otro lado.

### Dos aguas

Completa los tres capítulos para desbloquear esta práctica bajo la luna creciente. Puedes entrar desde el resultado final o desde **Capítulos**. Si pisas el aro pronto, tu pareja frena. Si esperas fuera hasta que acelere, tendrás que avanzar y girar más deprisa. Prueba los dos ritmos para encender cada par de faroles. Tú eliges el orden. Repetir un ritmo con un buen giro conserva la racha.

### Controles

| Acción | Teclado | Ratón o pantalla táctil |
| --- | --- | --- |
| Elegir y confirmar | Flechas e Intro | Pulsa la opción |
| Caminar | ← y → o A y D | Mantén una flecha |
| Entrar y terminar | Mantén y suelta Espacio | Mantén y suelta Entrar |
| Pausa o volver | Esc, P para pausa | Pulsa el icono de pausa o Volver |
| Revisar la última jugada | R tras un intento | Ver jugada tras un error o en Pausa |
| Detener la repetición en el momento clave | C | Pulsa el botón del rombo verde |
| Sonido | M | Pulsa el altavoz |
| Pantalla completa si está disponible | F | Icono en la portada |

En la repetición, Espacio pausa o reanuda y las flechas recorren los fotogramas. También puedes arrastrar el rombo dorado de la barra. Las franjas verdes marcan momentos en los que podías actuar o conservar la conexión. **C** te lleva a la entrada, el giro, el cambio de ritmo o el contacto. Si te adelantaste, verás el último instante de tu intento. Esc te devuelve a la partida.

![Dos aguas en la repetición. El rombo verde indica cuándo frenó la pareja al ver al jugador en el aro](docs/dos-aguas.png)

Se guardan capítulos completados, mejores marcas y ajustes en el navegador cuando permite almacenamiento local. La última jugada solo se conserva en memoria. El sonido empieza al interactuar. El ejercicio es ficticio y no sustituye la práctica supervisada.

## Desarrollo

Lee [AGENTS.md](AGENTS.md), el [estado](docs/estado.md), la [visión](docs/vision.md), las [fuentes de Aikido](docs/aikido.md) y la [dirección artística](docs/arte.md).

Con Node 24, ejecuta `node --test --test-isolation=none tests/*.test.cjs`. Para actualizar la edición de un solo archivo tras editar las fuentes, ejecuta `node scripts/pack.cjs`. Consulta la [arquitectura y las pruebas](docs/arquitectura.md).
