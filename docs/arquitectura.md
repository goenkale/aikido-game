# Arquitectura y comprobación

## Arranque

`index.html` carga scripts clásicos en orden dentro del espacio de nombres `Maai`. La aplicación funciona sin peticiones, paquetes de ejecución ni servidor. `scripts/pack.cjs` integra las mismas fuentes en `MAAI.html`. Editar el original y volver a generar el archivo de distribución. Los dos formatos pueden tener almacenes independientes según el navegador y la ruta.

| Área | Archivos en src | Responsabilidad |
| --- | --- | --- |
| Simulación | tide.js, echo.js | Posiciones, ritmos, condición de entrada, sucesión de tramos, valoración y transiciones. No dependen del navegador. |
| Sesión | game.js | Rutas, acciones compartidas, reducción del tiempo en pasos de hasta 1/120 s y guardado. |
| Revisión | replay.js | Hasta 120 muestras de posiciones y posturas a 24 Hz para reconstruir el último intento. No captura imágenes ni graba al usuario. |
| Arte | pixel.js, bay.js, actors.js | Primitivas enteras, escenarios precalculados por paleta, movimiento de agua, figuras y manos compartidas. |
| Interfaz | ui.js, paint.js | Glifos originales, rótulos, menús y regiones activas en coordenadas 512 × 288. |
| Navegador | main.js, sound.js | Eventos, escala del puntero, foco, pantalla completa, animación y síntesis tras el primer gesto. |

El bucle limita el intervalo de una actualización a 100 ms. Al perder el foco se vacían los controles y se entra en pausa. Si se estaba girando, hay que mantener de nuevo la acción. El progreso `maai.sea.1` solo conserva preferencias, mejores marcas, capítulos completados y lado de la práctica. Si falla el acceso a localStorage la sesión sigue en memoria.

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
npm install --prefix "$deps" @napi-rs/canvas
export NODE_PATH="$deps/node_modules"
node tests/canvas.cjs
node tests/canvas.cjs --standalone
```

La variable opcional `MAAI_FRAMES` guarda PNG de prueba en un directorio ya creado. La portada del README procede del fotograma `home.png` de esa prueba. Los eventos simulados en Node ejecutan los scripts de entrada y el lienzo. La composición CSS, la política de audio y los dispositivos de entrada físicos se comprueban por separado.

## Prueba manual pendiente

- Abrir el archivo autónomo sin red. Confirmar escala nítida en escritorio y en móvil en horizontal.
- Completar La orilla con teclado y luego con el botón táctil, manteniéndolo al salir de su área. Pausar en mitad del giro y reanudar.
- Escuchar el gong inicial, las señales de distancia y la resolución musical. Alternar M y comprobar que el silencio se conserva al recargar.
- Fallar un giro, revisar con R, recorrer fotogramas, volver y corregir el intento. Completar El eco desde el otro lado.
- Comprobar la persistencia al recargar desde la misma ruta. Verificar el aviso cuando el almacenamiento no esté disponible.
