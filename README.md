# Visual Reactive Studio

Editor audiovisual para navegador con render local. En Windows, con las dependencias y el build incluidos en la carpeta de trabajo, abre **Iniciar.cmd**. Mantén su consola abierta durante la sesión. Usa Chrome de escritorio con WebGL2 y aceleración gráfica. Al iniciar verás un nudo luminoso y la pista original **Night Relay** lista para reproducir.

![Editor](studio-preview.png)

## Instalación reproducible

### Publicar con Docker

Desde esta carpeta:

```sh
docker build -t visual-reactive-studio .
docker run --rm -p 8080:80 visual-reactive-studio
```

Abre `http://localhost:8080`. El contenedor solo sirve el frontend; el render WebGL, el audio y la exportación ocurren en el navegador de cada visitante.

### Publicar en Vercel

Importa el repositorio `kmilo1978/visualreactivestudio` en Vercel y pulsa Deploy. `vercel.json` ya define `npm run build` y la carpeta `dist`. También puedes usar la CLI: `npx vercel --prod` desde esta carpeta.

Kaggle no es apropiado como hosting permanente. Puedes clonar el repositorio en un notebook y ejecutar `npm ci` y `npm run build`, pero el servidor será temporal y el acceso público dependerá del proxy del notebook. Para una URL estable usa Vercel, Docker en un VPS o un servicio estático.

Probado con Node 24.14.0 y npm 11.9.0. En PowerShell abre una terminal en esta carpeta y ejecuta los comandos por separado. Si la política de PowerShell bloquea npm, usa npm.cmd.

```sh
npm ci
npm run dev
```

Abre la dirección localhost indicada por Vite. Para validar y servir producción, detén desarrollo con Ctrl+C y ejecuta

```sh
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

El servidor de previsualización solo sirve ficheros. Con el puerto anterior entra en [el estudio](http://127.0.0.1:4173/) o [el editor clásico](http://127.0.0.1:4173/?classic). Cada origen, incluido el puerto, mantiene su propia biblioteca IndexedDB. Usa un ZIP para cambiar de origen o de equipo.

## Sesión rápida

Para explorar sin pista, selecciona **Sin música** y pulsa reproducir. El reloj independiente permite recorrer hasta 15 minutos; al volver a la música se recupera el rango anterior. En «Exploración fractal 3D», **Viaje Mandelbox 3D** ofrece una cámara con recorrido reproducible por semilla. La velocidad, perspectiva, niebla y luz se ajustan en el inspector. La exportación de una exploración silenciosa no incluye audio.

En **Ajustes → Reacción a la música**, activa «Banda de audio» para modular un parámetro por capa: zoom, luz, giro, color o prisma. Selecciona la banda y ajusta ataque, liberación y cantidad. «Oscilación lenta (LFO)» funciona también sin música y tiene frecuencia regulable. La modulación está desactivada en proyectos anteriores hasta que la actives. En **Postprocesamiento** puedes ajustar caleidoscopio, desfase RGB (prisma) y eco espacial; este último mezcla una copia ampliada del fotograma actual, no es una estela temporal. El análisis global de audio y la modulación individual se aplican consecutivamente.

El cargador acepta MP3, WAV, FLAC, AAC, OGG, M4A, Opus, WebM, AIFF y CAF. La decodificación depende de los códecs disponibles en Chrome o Edge; si un archivo no abre, conviértelo a WAV o MP3 desde el navegador o usa la demo integrada.

El recorrido se aproxima a la superficie mediante un estimador de distancia: no garantiza atravesar cavidades conectadas ni detección exacta de colisiones. El desplazamiento y las variaciones de escala son deliberadamente graduales. El rendimiento y la fluidez dependen del dispositivo, la resolución y las capas activas; conviene probar un fragmento antes de una exportación larga.

1. Pulsa espacio o el botón de reproducción. El nombre de la pista abre el selector de archivos. En Audio puedes volver a la demo, activar el micrófono o compartir una pestaña con sonido. Detener libera la captura. La compatibilidad con AAC, FLAC y el sonido del sistema depende del navegador.
2. Busca un efecto, elígelo y ajusta sus controles. El corazón guarda un favorito. Prueba la banda de graves en la geometría, añade una capa de efecto en Capas, selecciona Galaxy, elige agudos y ajusta opacidad y mezcla. Arrastra los bordes interiores para cambiar el ancho de los paneles.
3. En Capas, T añade texto y el icono de imagen importa logotipos, vídeo o un modelo. SVG se limita a formas estáticas. Usa glTF 2.0 con recursos integrados. Las capas superiores se pintan al final. Para mover o editar una capa selecciónala primero.
4. Haz clic en la onda para buscar. Ajusta los segundos De y a para bucle y exportación. El botón de repetición activa el bucle. La bandera añade una marca. El rombo fija la intensidad que se interpolará. Para una secuencia, registra la escena inicial a tiempo cero, avanza, selecciona otro efecto y pulsa Escena. Las marcas gobiernan la primera capa FX y tienen prioridad sobre la selección manual. Revisa y elimina puntos en Secuencia. Auto cambia de escena cada ocho tiempos según el BPM estimado y la energía de la pista. Si falta tempo utiliza 120 BPM como referencia interna.
5. El disquete guarda por nombre y reemplaza una versión anterior del mismo nombre. La carpeta abre proyectos, duplicación, cambio de nombre y eliminación. El borrador se guarda automáticamente. JSON conserva los ajustes visuales y referencias locales, y usa la pista abierta al importarlo. ZIP incluye el manifiesto v1 y recursos, con límite conjunto de 300 MB. La demo se regenera localmente. Antes de borrar datos del navegador exporta un ZIP.
6. Elige relación de aspecto sobre el lienzo o dimensiones libres en Configuración. La cámara guarda el PNG de vista previa. Exportar permite elegir fragmento, tamaño, tasa de bits, audio y FPS. Los botones de formato aparecen tras consultar WebCodecs. El perfil de vista previa no determina la resolución exportada. Prueba primero unos segundos. La codificación usa memoria local y puede fallar por límites del dispositivo aun si el navegador declara soporte.

## Directo

V alterna la vista limpia, Esc sale de ella, F activa pantalla completa y espacio reproduce o pausa. 1 a 9 seleccionan las primeras geometrías, R elige al azar, + y − ajustan intensidad, [ y ] sensibilidad. En VJ manual se ignoran las marcas programadas. La ventana del monitor duplica el lienzo para capturarla en OBS. Configura el audio de OBS por separado. Mantén visible la pestaña fuente para evitar la suspensión del navegador.

## Despliegue y pruebas

Publica únicamente el contenido de dist en un alojamiento estático HTTPS, conservando assets, thumbs y avisos. No abras el HTML con file://. No se requiere backend. No se ha publicado nada. El editor clásico es independiente y su alternativa FFmpeg puede solicitar el runtime de jsDelivr cuando faltan los binarios locales. El editor principal funciona sin esa descarga.

Las pruebas de navegador requieren Google Chrome instalado. Las de vídeo también requieren ffprobe en PATH. Ejecuta por separado después del build.

```sh
npm run test:ui
node tests/movie.mjs
node tests/gallery.mjs
```

La última prueba regenera las miniaturas. Vuelve a compilar para incluir cambios en dist. Para reconstruir los avisos ejecuta node tests/notices.cjs y revisa manualmente los paquetes sin fichero de licencia incluido.

Consulta [arquitectura](ARCHITECTURE.md), [avance, pruebas y límites](PROGRESS.md), [auditoría](LICENSE_AUDIT.md), [referencias](references.md) y [avisos](THIRD_PARTY_NOTICES.md).

## Escenas inmersivas

El filtro Inmersivas reúne Prism Cathedral, Opal Bloom, Orbital Foundry y Crystal Circuit. Son cuatro shaders originales. Usa Subir música debajo del lienzo o arrastra un archivo de audio al centro. Se analiza localmente, se inicia la reproducción y se eliminan las marcas de la pista anterior. Guarda una copia del proyecto antes de cambiar la canción si quieres conservar su secuencia.

En Ajustes abre Reacción a la música. Con Todas las bandas, Graves modula la expansión, Medios afecta la fase del movimiento y Agudos controla los destellos. Cada control admite un multiplicador entre 0 y 3. Los cuatro archivos de presets/ se cargan con Proyectos → Importar. Para conservar tu música entre sesiones usa el mismo origen local y exporta también el ZIP.

## Biblioteca de 56 escenas

Elige una de las siete categorías visibles. Todos restablece el filtro y el corazón muestra los favoritos. El buscador consulta también las descripciones. Prueba «hongos» o «mandala» en Todos.

Arte psicodélico incluye Bosque astral y Ojo solar. Los graves impulsan la escala, los medios alteran el movimiento y los agudos encienden esporas o reflejos. Usa Complejidad para ajustar la densidad de esporas o la luminosidad de las órbitas. Las dos imágenes de base están incluidas en public/art y se procesan mediante shaders locales.

## Escenas profundas y transiciones

Las categorías Cosmos, Santuarios, Trance y Fractales profundos contienen 18 escenas nuevas. Para programar una transición, selecciona un efecto y pulsa Escena en el punto deseado de la línea de tiempo. Elige el tipo y la duración en segundos antes de añadir el punto. La transición mezcla ambas escenas al reproducir y exportar. Orbit Loom usa una mezcla básica cuando participa en una transición.

## Motor fractal 3D

En la categoría Motor fractal 3D, selecciona Mandelbulbo profundo. El panel Cámara y profundidad ajusta distancia, giro, elevación, niebla e iluminación. Las bandas de audio influyen en la forma y la luz. La cámara orbita alrededor del sólido y los ajustes se guardan con el proyecto. Las sombras y la oclusión aumentan la carga gráfica.

## Selección manual y movimiento

Al seleccionar un efecto durante una secuencia se muestra ese efecto de inmediato sin borrar los marcadores. Al desplazar la posición, activar Auto o añadir una escena, vuelve la previsualización de la secuencia. Mandelbulbo profundo usa una órbita y acercamiento más suave y cálculos de iluminación más ligeros. Los fractales originales se mantienen.

## Viajes inmersivos

La categoría Viajes inmersivos incorpora Umbral de luz y Santuario infinito, dos recorridos originales con portales, arcos luminosos y respuesta al audio. El movimiento se calcula con el tiempo de la pista. Son composiciones en capas de profundidad aparente, no navegación libre por un fractal tridimensional. El movimiento se detiene al pausar la pista.

## Exploración fractal 3D

En Exploración fractal 3D, Viaje Mandelbox 3D recorre una ruta fija dentro y alrededor de una estructura Mandelbox. El estimador se adaptó de Fractr. La cámara puede orientarse con Giro y Elevación y desplazarse con Posición. La escala reacciona al audio. El movimiento es determinista para que vista previa y exportación usen la misma trayectoria.

El cálculo 3D es exigente. Configuración permite reducir la resolución de vista previa. La prueba automatizada usa renderizado por software y no representa el rendimiento de una GPU real.
