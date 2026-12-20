# Referencias y decisiones de arquitectura

Análisis de descripciones públicas, documentación y repositorios. No se tuvo acceso al código privado de los productos ni se probaron sus versiones comerciales. Las recomendaciones siguientes son criterios de diseño, no una lista de funciones terminadas.

| Referencia | Patrón observado | Aplicación recomendada |
| --- | --- | --- |
| [Photism](https://photism.app/) | Catálogo de escenas, medidores, herramientas de personalización de logos y distintas superficies de reproducción | Permitir llegar rápidamente a una escena con sonido de prueba y separar la salida limpia del editor. Evitar depender de un DAW. |
| [UON en Photism](https://photism.app/drops/uon/) | Material prerenderizado en capas 4K con asignación de graves, medios y agudos y automatización | Componer capas propias con rutas de audio explícitas. Evaluar resolución de salida por dispositivo sin redistribuir clips. |
| [Butterchurn](https://butterchurnviz.com/) y [API](https://github.com/jberg/butterchurn#usage) | El sitio exige JavaScript. El motor documenta un contexto de audio, un canvas, conexión a un nodo, mezcla de presets y render explícito | Separar el contexto gráfico del de Three, evitar duplicar salida de audio y limitar las ecuaciones a contenido propio auditado. |
| [Shadertoy](https://www.shadertoy.com/) | Portada inaccesible al lector. La [documentación de compatibilidad de Maxon](https://help.maxon.net/ag/en-us/Content/html/Generator_shadertoy.html) describe tiempo de composición y cuatro canales de textura | Suministrar tiempo absoluto y resolución al fragment shader. En exportación calcular tiempo desde el índice de frame. No cargar GLSL externo del usuario. |
| [Hydra](https://hydra.ojack.xyz/) y [motor](https://github.com/hydra-synth/hydra-synth) | La página dinámica no ofreció texto. El motor documenta osciladores encadenados y entradas/salidas que admiten realimentación | Para feedback propio alternar dos buffers, borrar historial al buscar y fijar un estado inicial de exportación. Evitar ejecución de código libre y captura automática del micrófono. |
| [Synesthesia](https://www.synesthesia.live/) | Escenas GLSL, control directo, MIDI/OSC y creación de shaders | Diferenciar mezcla en vivo y edición precisa. Para MIDI, comprobar navigator.requestMIDIAccess y pedir acceso solo tras una acción explícita, sin SysEx, con teclado alternativo. |

## Selección de herramientas

- Conservar React, TypeScript, Vite y Zustand de la base. MUI y Emotion ya resuelven la UI heredada. Tailwind y shadcn requieren migración de estilos sin ventaja directa para la salida de vídeo. Lucide puede unificar iconos nuevos.
- Three.js permite controlar buffers, materiales y ciclo manual. R3F y Drei encajan donde ya exista un árbol React 3D. Para posprocesado basta un compositor por salida. Evitar apilar postprocessing con otro árbol de react-postprocessing.
- [Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) y la FFT local permiten compartir métricas. Meyda es candidata si faltan descriptores. WaveSurfer duplica la onda existente. Tone.js solo se justifica con un secuenciador o síntesis compleja.
- Math.js añade un evaluador innecesario para ecuaciones fijas. Simplex Noise es útil en desplazamientos de CPU si se mide una ventaja. GSAP introduce un segundo reloj que habría que controlar en exportación.
- [WebCodecs](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API) resuelve codificación individual. El multiplexado puede usar mp4-muxer heredado para MP4 o [Mediabunny](https://github.com/Vanilagy/mediabunny) para varios contenedores. Evitar dos implementaciones activas del mismo flujo. MediaRecorder es una alternativa en tiempo real, su precisión temporal depende de la reproducción. Véase la [auditoría](LICENSE_AUDIT.md) para FFmpeg.
- IndexedDB conserva blobs y registros locales. Dexie facilita migraciones y transacciones con varias tablas. No mezclar esquemas independientes sobre el mismo almacén.
- Blender solo se justifica para producir modelos fuera del navegador. Tauri y JUCE quedan fuera del objetivo web. Vitest permite pruebas matemáticas independientes de hardware y Playwright permite verificar interacciones y archivos generados en un navegador real.
