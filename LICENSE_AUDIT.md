# Auditoría de licencias y compatibilidad

## Alcance y decisión

Se revisaron la raíz de cada repositorio, su README, las licencias presentes y el manifiesto npm cuando estaba en la raíz. Cada enlace de la tabla apunta al commit consultado. La selección de candidatos no acredita derechos sobre sus medios, modelos, tipografías, sonidos, ejemplos o marcas. No se incorporan recursos artísticos de terceros de estos repositorios. Esta evaluación técnica no sustituye una revisión jurídica antes de comercializar.

La base es [7g3n/phase-viz en a9a135f](https://github.com/7g3n/phase-viz/tree/a9a135fa88dcb06f8a60e0163ea65d20b3b2f9b1). Su [licencia MIT](https://github.com/7g3n/phase-viz/blob/a9a135fa88dcb06f8a60e0163ea65d20b3b2f9b1/LICENSE) permite modificación, distribución y uso comercial conservando el aviso de 2026 de Nagisa Dozono y el texto de la licencia. Mantenerlos en fuentes y distribuciones. Los recursos de public del original se excluyen de la selección. Los presets declarativos del código fuente se evalúan bajo la licencia del código.

## Candidatos complementarios

| Referencia exacta | Evidencia | Compatibilidad y decisión |
| --- | --- | --- |
| [jberg/butterchurn](https://github.com/jberg/butterchurn/tree/fbac2f6bab62fd9c6a50ebbeb29359c5eb05903e) | MIT · Jordan Berg (2013–2018) | WebGL, EEL/WASM en este commit. Usar motor separado y ecuaciones propias de confianza. Verificar versión npm por separado. |
| [jberg/butterchurn-presets](https://github.com/jberg/butterchurn-presets/tree/c10e2616762f262de898e5d4c1f162a3e01340c1) | MIT · Jordan Berg (2013–2018), alcance individual incierto | Conversión de obras de varios autores y posible inclusión de imágenes. Bloquear todo el catálogo. |
| [hydra-synth/hydra-synth](https://github.com/hydra-synth/hydra-synth/tree/9d29a9f4fd8f9081b9759943f38db36f05b9a88f) | AGPL-3.0 | regl, Meyda y raf-loop. Integración técnicamente viable con makeGlobal y detectAudio desactivados, excluida por condiciones de distribución y red. |
| [BiancaDogareci/Synesthesia-Web-App](https://github.com/BiancaDogareci/Synesthesia-Web-App/tree/bb6aa408b5a91ee151ddc9705f1c80687508221c) | Sin licencia identificada | FFT en navegador y fractales 2D/3D. Usar únicamente fórmulas públicas e implementación propia. |
| [IchoKatsarski/lmns-threejs](https://github.com/IchoKatsarski/lmns-threejs/tree/2f76d75863480b0f588c872aba33df46e78f53b8) | MIT declarado en README, sin LICENSE en raíz | Three.js, modelos y sombreadores con disparo por percusión. Evitar copiar materiales y modelos de procedencia incierta. |
| [Charmander0128/musicgeometrypanel](https://github.com/Charmander0128/musicgeometrypanel/tree/99305bf43b1765e913cdfd1983711e4daeff5559) | MIT declarado en README, sin LICENSE en raíz | Three.js y partículas con interpolación de formas. Evitar importar HTML o assets del sitio. |
| [tgcnzn/Interactive-Particles-Music-Visualizer](https://github.com/tgcnzn/Interactive-Particles-Music-Visualizer/tree/afe366de4c10e15f627958d7893ab21da8290ea8) | MIT · Codrops (2009–2022) | Three 0.158, GSAP, dat.gui y detector de tempo. API anterior y dependencias de animación redundantes. Excluir medios y revisar créditos externos si se porta. |
| [erikkieu/resonance-visualizer](https://github.com/erikkieu/resonance-visualizer/tree/b8cf531d14c5df4ffbeb9b40e6cb289a6a716dea) | MIT · erikkieu (2026) | Three 0.186.1, WebGL2 y GLSL. Requiere revisar créditos adicionales de Pavel Dobryakov, Ashima Arts, Stefan Gustavson y Dave Hoskins antes de adaptar el solver o el ruido. |
| [Shadowwyyy/Audio-visualizer-3d](https://github.com/Shadowwyyy/Audio-visualizer-3d/tree/505d74961dee42bf4dcf8ceb770dd4dfb451a197) | MIT · Jeet Sharma (2025), archivo License | Frontend Three.js con desplazamiento de vértices y backend separado. El backend excede el alcance local. |
| [kai-claw/soundscape](https://github.com/kai-claw/soundscape/tree/14d41c6880ec788d6275cf06dbc2881b82f4d647) | MIT · Kai & Christian (2026) | React 19, R3F 9.5, Three 0.182, Zustand 5. Compatible a nivel conceptual. Evitar duplicar el estado y compositor. |
| [TheAdkk/dalia](https://github.com/TheAdkk/dalia/tree/aa30d84365676f5a16f7143a299dfbac85ea890d) | GPL-3.0 | Rust/WASM, FFT de siete bandas y Three. Falta evidencia de beneficio en este proyecto. Excluir. |

La [licencia MIT](https://opensource.org/license/mit) permite uso comercial con conservación del aviso y del permiso. En los casos con declaración solo en README se opta por referencia funcional hasta confirmar alcance, autoría y texto aplicable. GPL y AGPL permiten explotación comercial con condiciones de copyleft. Distribuir combinaciones sujetas a esas licencias obliga a atender sus condiciones de acceso al código fuente correspondiente. La [sección 13 de AGPL](https://github.com/hydra-synth/hydra-synth/blob/9d29a9f4fd8f9081b9759943f38db36f05b9a88f/LICENSE#L540) también contempla interacción remota con versiones modificadas. El descarte responde a la política de integración del proyecto.

### Comprobación individual de presets

En el árbol completo de butterchurn-presets se localizaron 1539 entradas y un único archivo LICENSE en raíz. Se leyó el contenido de los 1008 JSON de presets sin ejecutarlos. Ninguno contenía las cadenas de licencia, copyright, SPDX, Creative Commons, CC-BY o CC BY buscadas sin distinguir mayúsculas. El [índice](https://github.com/jberg/butterchurn-presets/blob/c10e2616762f262de898e5d4c1f162a3e01340c1/presetPackMeta.js) enumera mezclas y autores. Una búsqueda textual negativa no prueba ausencia de derechos ni autoriza la redistribución. Resultado de admisión individual de este catálogo, cero. Cualquier futura excepción requiere evidencia por obra, incluidas imágenes y aportaciones de otros autores. Evitar evaluar ecuaciones procedentes de JSON del usuario.

## Paquetes adicionales observados en la instalación

Butterchurn 2.6.7 npm incluye LICENSE MIT de Jordan Berg, 2013–2018. Su manifiesto declara @babel/runtime ^7.0.0 y ecma-proposal-math-extensions 0.0.2. Difiere de la rama actual examinada arriba. No importar butterchurnExtraImages. Conservar el aviso del paquete junto a su licencia.

Otros manifiestos presentes durante el desarrollo incluyen lucide-react 1.94.0 (ISC, conservar también los avisos de iconos derivados de Feather si se usan), dexie 4.4.7 (Apache-2.0), zod 4.6.7 y fflate 0.8.4 (MIT) y dompurify 3.5.2 (MPL-2.0 o Apache-2.0, se recomienda Apache-2.0). La presencia en node_modules no implica inclusión en el bundle.

## Dependencias de Phase Viz original

Versiones resueltas en el [lockfile original](https://github.com/7g3n/phase-viz/blob/a9a135fa88dcb06f8a60e0163ea65d20b3b2f9b1/package-lock.json). Este inventario describe la base auditada. El lockfile del estudio determina qué versiones instala la adaptación.

| Grupo | Paquetes y versiones | Licencia declarada |
| --- | --- | --- |
| UI | react y react-dom 19.2.4, zustand 5.0.13, @mui/material e icons-material 7.3.9, @emotion/react 11.14.0, @emotion/styled 11.14.1 | MIT |
| Render | three 0.184.0, @types/three 0.184.1, @react-three/fiber 9.6.1 y drei 10.7.7 | MIT |
| Efectos | postprocessing 6.39.1 | Zlib, conservar aviso en fuentes e identificar cambios |
| Fuente | @fontsource/roboto 5.2.10 | OFL 1.1, incluir texto y atribución al distribuirla |
| Vídeo | mp4-muxer 5.2.2, @ffmpeg/ffmpeg 0.12.15 y @ffmpeg/util 0.12.2 | MIT |
| Núcleo de vídeo | @ffmpeg/core 0.12.10 | GPL-2.0-or-later, excluir binarios de public/vendor |

El lockfile original contiene 153 entradas de paquetes sin marca dev. Se contaron 135 MIT, cinco Apache-2.0, cinco ISC, cuatro BSD-3-Clause y una de cada licencia Zlib, OFL, GPL y sin dato. Para esta última, webgl-constants 1.1.1, se verificó LICENSE local MIT de Tim van Scherpenzeel (2019). Las licencias permisivas citadas admiten uso comercial. Conservar avisos, textos de licencia y, donde proceda, NOTICE e identificación de cambios. No sugerir respaldo de los autores.

Antes de redistribuir una nueva compilación, comprobar los módulos realmente empaquetados y sus avisos, incluidos transitivos. El wrapper MIT de FFmpeg no cubre el binario. Si se reintroduce el núcleo revisar [las condiciones de la compilación](https://www.ffmpeg.org/legal.html), sus códecs, las obligaciones de fuentes y posibles patentes por territorio. Para medios del usuario, comprobar derechos sobre música e imágenes antes de publicar el vídeo.

## Arte psicodélico

Las bases bosque.png y ojo.png se generaron con ImageGen para este proyecto y se distribuyen como imágenes locales. Los enlaces de Magnific y Google no se pudieron consultar directamente. No se incorporaron imágenes de esos sitios. El navegador no contacta con un servicio generativo. Los shaders de movimiento, luz y reacción son propios.

## Referencias para exploración inmersiva

Se revisó paulrobello/fractals en el commit 97e99295d84982bab0c4aad6e9a3593c4f8f0c4a. Su README indica MIT, pero la copia revisada no incluye archivo LICENSE. No se incorporaron archivos. El proyecto aporta ideas de control de calidad y exploración espacial.

GAGANANAIR/Mandelbulb- en fb16658e97bea4bcc48c6e1b25cba20638161a22 incluye licencia MIT de Gagan A Nair. Se probaron adaptaciones experimentales, que se descartaron por su resultado visual. No se distribuye su código ni sus recursos.

Fractal Voyager declara MIT y ofrece fractales 2D con audio y soporte WebGL2. Queda como referencia para análisis posterior. Umbral de luz y Santuario infinito son shaders originales del estudio.

Fractr, commit 1075ba7c552bdff29ce3184fa6cd0a4e03b920d2, contiene LICENSE MIT de Christopher Quadflieg. Se adaptó su estimador de distancia Mandelbox desde WGSL a GLSL para el recorrido 3D. Consulte FRACTR_LICENSE.txt y THIRD_PARTY_NOTICES.md. El resto del motor Fractr y sus recursos no se copiaron.
