# Estado de la primera versión

## Comprobado

- Phase Viz a9a135f se instaló y abrió sin modificar en Chrome. Las diez pruebas originales pasaron. Se conservan sus fuentes y licencia, sin binarios FFmpeg ni material promocional original.
- El build TypeScript y Vite de producción terminó. Vitest pasó 14 pruebas en seis ficheros. Se verificaron las seis bandas con tonos sintéticos, silencio, envolvente, BPM de Night Relay, validación básica y proporciones. npm audit fix informó de cero vulnerabilidades conocidas tras las actualizaciones compatibles.
- Playwright con Chrome y SwiftShader renderizó 50 escenas distintas con dos señales cada una y generó las miniaturas. Butterchurn se comprobó por separado, incluido cambio de tamaño y liberación. Se ajustó después el encuadre inicial del nudo.
- El recorrido de producción probó selección, velocidad, escena, SVG, texto, guardar y recargar, VJ, pantalla completa, descarga WebM, JSON y ZIP de ida y vuelta, carga WAV, ancho a 390 px y apertura del editor clásico. En el último recorrido no hubo errores de consola. También se verificó reproducción en el navegador integrado.
- Chrome y ffprobe comprobaron clips de un segundo a 640 × 360, 30 FPS, 30 fotogramas. VP9 y Opus dieron 1,000 s, H.264 y AAC 1,002667 s. Las dos pistas empiezan en 0. Sin audio, WebM informa 0,966 s y MP4 1,000 s. Se probaron cancelación, SVG, modelo integrado, rechazo de referencias externas y lectura de vídeos.

## Límites y trabajo pendiente

- No se certifican 4K, 60 FPS sostenidos, sincronía en pistas largas, todos los dispositivos móviles, Firefox, Safari, OBS, micrófono ni audio de sistema. La detección de códecs comprueba configuraciones y el proceso informa errores. No hay recuperación automática con otro códec en el estudio. No se ha medido la precisión del seek de vídeos importados en todas las combinaciones.
- El modo clásico mantiene su propia interfaz, proyectos y exportación. La integración de Butterchurn consiste en un preset original en directo. No se exporta ni se importan ecuaciones. Hydra se excluyó por licencia y arquitectura. MIDI se evaluó, sin implementación.
- La automatización se limita a escenas e intensidad de la primera capa FX. Las transiciones son temporales y el cambio manual VJ es directo. No hay morph entre motores, edición multipista de audio, mapeo MIDI ni keyframes universales.
- Hay controles de posición, rotación, escala, brillo, color, banda y filtros según el tipo de capa. Quedan pendientes cámara 3D general, profundidad de campo, desenfoque de movimiento, controles avanzados de materiales y partículas derivadas de la silueta de un logo.
- El límite de capas es fijo y la resolución se adapta. El análisis se realiza por bloques en el hilo principal. No hay gestión automática de recursos huérfanos de IndexedDB. El almacenamiento depende del espacio disponible. Mantener copias ZIP.
- Falta generalizar el registro de motores para plugins autónomos. Las simulaciones son aproximaciones visuales acotadas. La vista adaptable prioriza escritorio. El proyecto no se ha desplegado en un alojamiento público.

## Ampliación a 54 efectos

Añadidas cuatro escenas GLSL originales en la categoría Inmersivas, cuatro presets JSON validados, tres ganancias musicales independientes por capa FX y arrastre de audio al lienzo. La prueba de galería comprobó 54 imágenes distintas y respuesta de cada una a cambios en los datos de audio. El nuevo build pasó las 14 pruebas unitarias y el recorrido Playwright en producción, incluida la selección de Prism Cathedral, ajuste de graves y carga WAV tanto por selector como mediante drop. Se comprobó Opal Bloom en la ventana local. La carga de una nueva pista reinicia la secuencia.

## Biblioteca con filtros y arte psicodélico

Siete categorías, búsqueda por texto descriptivo y dos ilustraciones locales reactivas. Chrome comprobó la categoría de arte, ambas tarjetas y la búsqueda por hongos. La galería validó 56 imágenes distintas con dos señales cada una. Se mantienen las limitaciones de la primera versión.

## Escenas profundas

Se añadieron 18 escenas hasta un total de 74 y siete transiciones adicionales. Los 74 efectos generaron imágenes distintas con dos señales de prueba. Se verificaron los 13 tipos de transición distintos al corte en Chrome, incluidas sus imágenes intermedias. La compilación, 14 pruebas unitarias y el recorrido de interfaz y exportación WebM pasaron. El tiempo de transición se guarda por escena. Las transiciones con Orbit Loom usan mezcla básica.

## Primera versión del motor fractal 3D

Se añadió un Mandelbulbo con cámara orbital, estimación de distancia, sombras, oclusión, niebla, reacción al audio y controles serializables. La galería verificó 75 escenas con dos niveles de audio. La prueba específica comprobó cambios de píxeles al ajustar cámara, niebla y luz. El editor se probó con Chrome, incluido el cambio de controles, guardado y exportación WebM de su recorrido general. No se ha validado exportación larga ni rendimiento 4K de esta escena. La navegación interior y las familias adicionales quedan pendientes.

## Corrección de selección y movimiento

Se detectó que las escenas programadas podían ocultar la selección manual. La selección ahora tiene prioridad en la previsualización hasta desplazar el cursor, añadir un punto o activar Auto. Las marcas permanecen en el proyecto y la exportación sigue la secuencia guardada. Se redujo el coste del Mandelbulbo y se retiró la deformación brusca de medios. El render puede seguir siendo exigente según la GPU. Se comprobaron 14 pruebas y la selección de Mandelbrot y Julia con una marca presente en Chrome.

## Recorridos inmersivos

Se revisaron varios proyectos WebGL. Se descartó una primera adaptación de fórmulas por el grano y la estética. Se añadieron dos composiciones originales de profundidad aparente. Las 77 escenas se renderizaron con dos niveles de audio y produjeron imágenes distintas. Las 14 pruebas unitarias y el recorrido de interfaz y exportación WebM pasaron en Chrome. No se ha medido 4K ni se garantiza una tasa de cuadros concreta.

## Corrección de continuidad

El reloj visual ya no cambia de posición según los medios. Las muestras de audio de pistas se interpolan temporalmente y la pulsación de zoom se redujo. La reacción sigue dependiendo de intensidad y banda. Esto corrige una fuente de movimiento discontinuo, pero no garantiza una tasa de fotogramas determinada. Las pruebas no midieron el rendimiento de la GPU del usuario.

En la biblioteca, varias escenas generan profundidad aparente mediante capas y shaders. Mandelbulbo profundo y algunos fractales de la categoría Fractales utilizan estimación de distancia tridimensional, pero el estudio todavía no implementa un recorrido libre completo por fractales como los de una herramienta de renderizado especializada. Se conservaron componentes de Phase Viz y se integró Butterchurn con un preset propio. La mayoría de los demás repositorios auditados se utilizaron como referencia y no se incorporó su código.

## Recorrido 3D con Fractr

Se tradujo y adaptó el estimador Mandelbox del proyecto Fractr MIT, commit 1075ba7c552bdff29ce3184fa6cd0a4e03b920d2. Incluye ruta fija de cámara, controles de posición y orientación, iluminación, niebla y señal de audio. Se conservaron los 77 efectos anteriores.

La prueba en Chrome con SwiftShader a 240×135 verificó cambios de imagen a través del tiempo, cámara y audio. El tiempo observado fue de alrededor de 157–192 ms por fotograma en ejecución por software y no demuestra fluidez en GPU física. ffprobe identificó VP9 320×180 con audio Opus en un WebM de 0,2 s. Se requieren pruebas largas, sincronización a lo largo de toda una canción y pruebas en la GPU del usuario antes de afirmar fluidez. La trayectoria es fija, no hay controles de navegación libre.
