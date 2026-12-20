# Arquitectura del estudio

El arranque en src/start.ts separa por importación dinámica dos superficies. La clásica conserva el árbol original documentado en PHASE.md, Zustand, R3F, MUI, modos Wave, Image FX y visualizador 3D. El estudio usa React, componentes de inspección, una composición de capas y su propia gestión de estado. Ambos comparten las utilidades de FFT y partes del exportador WebCodecs. No se mezclan sus proyectos.

## Camino de un fotograma

1. Sound decodifica un File con Web Audio o conecta un MediaStream bajo petición. Para pistas calcula muestras FFT de 2048 puntos a 60 Hz y conserva los descriptores. La detección de pulsos compara flujo espectral y umbral. La autocorrelación estima tempo. Cambiar sensibilidad o envolventes invalida la caché de suavizado. En directo se analiza al pedir el fotograma.
2. Composer.draw toma una muestra temporal compartida, resuelve marcas, interpola intensidad y selecciona bandas por capa. Gallery usa Three.js, caché de objetos, geometrías, puntos, shaders y render targets. El paso final produce un lienzo que se copia inmediatamente al Canvas 2D. Media mantiene imágenes, vídeo y otro contexto para modelos. Milk encapsula el estado de Butterchurn y se carga bajo demanda.
3. El reloj de reproducción proporciona el tiempo real. La exportación crea un lienzo aparte, avanza en pasos de 1/FPS desde el inicio solicitado, espera el seek de las capas de vídeo y entrega PCM con el mismo origen temporal. El codificador aplica contrapresión y finaliza el multiplexor antes de descargar. La mezcla incluye la pista principal, sin audio de vídeos superpuestos.
4. IndexedDB mediante Dexie guarda borrador, favoritos, proyectos y objetos File. El historial en memoria agrupa arrastres y conserva hasta 80 estados visuales. Zod valida los descriptores y el importador ZIP solo acepta el formato sin compresión producido por el estudio. Los presets no ejecutan JavaScript o GLSL.

## Extensión

La interfaz de dibujo de Gallery integra actualización, tiempo, parámetros, audio y tamaño en render y libera recursos con dispose. La serialización corresponde a Project. Para incorporar un efecto en una familia actual amplía los datos y la fábrica de src/gallery, mantén estables los identificadores y actualiza las pruebas de recuento. La clasificación interna aún depende de rangos numéricos. Para un motor externo nuevo hace falta enlazar su adaptador en Composer y el validador. La API clásica de registro se conserva separada en src/engine/visual.

El límite de ocho capas es fijo. La vista previa reduce resolución con FPS bajos. Las simulaciones de difusión, advección y feedback aproximan cada instante desde una semilla en pasadas acotadas. Esto permite saltar en el tiempo, con diferencias frente a una simulación persistente. Orbit Loom sí conserva historia y por eso se limita al directo.
