# Shora & Midgard — Animación 2D

Animación 2D de 9.7 segundos hecha con HTML, Canvas y JavaScript puro, sin librerías ni dependencias. Se ve en el navegador y se exporta a MP4 con un botón, en horizontal, como reel vertical o cuadrado.

## Cómo correrlo

Necesitas:

- [Node.js](https://nodejs.org) 14 o superior
- Chrome o Edge actualizado (para generar los videos)

```bash
git clone https://github.com/GabrielMidgard/Shora-Midgard.git
cd Shora-Midgard
```

**En Windows:** doble clic en `Abrir animacion.bat`. Arranca el servidor y abre el navegador.

**En cualquier sistema:**

```bash
node servidor.js
```

Abre la dirección que aparece en la terminal, normalmente <http://localhost:8765/>. Si ese puerto está ocupado, usa el siguiente libre. Deja la terminal abierta mientras uses la animación.

> Si abres `animacion.html` directamente, la animación se ve, pero no se puede generar el video: el navegador bloquea la lectura de un canvas que contiene imágenes cargadas desde `file://`.

## Controles

| Control | Qué hace |
|---|---|
| **Cargar/reemplazar sprites manualmente** | Cambia imágenes solo durante la sesión. El archivo debe llamarse como la clave que reemplaza, por ejemplo `chica_risa.webp`, `hombre1.png` o `heart.webp`. |
| **Cargar/reemplazar audio** | Cambia el audio solo durante la sesión. |
| **Pausa / Reproducir** | Detiene o continúa la animación. |
| **Reiniciar** | Vuelve al segundo 0. Si al abrir la página no hay sonido, púlsalo: el navegador no reproduce audio hasta que haces clic. |
| **Marca de agua** | Pone el logo arriba a la derecha, arriba a la izquierda o lo quita. Lo que ves en la vista previa es lo que sale en el video. |
| **Generar video horizontal (16:9)** | Descarga un MP4 de 1920×1080. |
| **Generar reel vertical (9:16)** | Descarga un MP4 de 1080×1920. |
| **Generar video cuadrado (1:1)** | Descarga un MP4 de 1080×1080 para publicaciones de Instagram. |
| **Barra de tiempo** | Salta a cualquier momento. Al lado se ven la escena y el tiempo actual. |

Los videos salen a 60 fps con audio y se guardan en la carpeta de descargas.

## Estructura

```
animacion.html          Interfaz, animación y exportación
servidor.js             Servidor local mínimo
Abrir animacion.bat     Acceso directo para Windows
assets/
  Midgard/              Una imagen de Midgard por escena
  Shora/                Poses de Shora y heart.webp
  fondos/               Un fondo por escena
  audio/                Pista de audio
  marca/                Logo de la marca de agua
```

En `assets/Shora/` también hay poses alternativas que la animación no usa.

## Cómo se programó

### Línea de tiempo

`TIMELINE` es una lista de segmentos. Cada uno indica inicio, fin, escena, pose de Shora, lado en que aparece y si va volteada.

| Escena | Tiempo | Qué pasa |
|---|---|---|
| 1 | 0.00 – 2.29 s | Shora ríe y voltea junto a Midgard |
| 2 | 2.29 – 4.79 s | En la playa, señala a un lado y al otro |
| 3 | 4.79 – 6.71 s | Dispara, con fogonazos y retroceso |
| 4 | 6.71 – 9.70 s | Shora y Midgard juntos, con corazones |

### Dibujo por capas

`render(t)` dibuja el cuadro completo que corresponde al segundo `t`:

1. **Fondo**, con desenfoque, brillo y tinte. Se calcula una vez por escena y se reutiliza.
2. **Midgard**, con una respiración sutil.
3. **Shora**, con un rebote continuo de estirar y encoger (*squash & stretch*).
4. **Efectos**: fogonazos en la escena 3 y corazones en la 4.
5. **Marca de agua**, fija y semitransparente.

Los personajes se dibujan primero en un canvas auxiliar para teñirlos con el color de cada escena sin afectar al fondo.

Como el resultado depende solo de `t`, el mismo código sirve para reproducir, mover la barra de tiempo y exportar.

### Formatos horizontal, reel y cuadrado

Los personajes se colocan siempre en un espacio de 1280×720. `CONFIG.formats` define una cámara por escena que decide qué parte de ese espacio se ve. El reel y el cuadrado no son recortes del horizontal: acercan la cámara, mueven a Shora hacia Midgard y eligen qué parte del fondo mostrar.

### Exportación a MP4

El video no se graba en tiempo real. Se genera cuadro por cuadro, así que salen los 582 cuadros aunque la computadora vaya lenta:

1. Se dibuja cada cuadro con `render(t)`.
2. WebCodecs codifica el video en H.264 y el audio en AAC.
3. `buildMp4()` empaqueta ambos en un archivo MP4, también sin librerías.

Todo ocurre en el navegador; no se sube nada a ningún servidor.

## Personalizar

Todo se ajusta al inicio del script de `animacion.html`:

| Qué cambiar | Dónde |
|---|---|
| Archivos de imagen y audio | `AUTO_LOAD` y `AUTO_AUDIO` |
| Momentos, poses y lados | `TIMELINE` |
| Fondo, tinte y desenfoque por escena | `CONFIG.scenes` |
| Tamaño, posición y ritmo de los corazones | `CONFIG.scene4` |
| Opacidad, tamaño y margen de la marca de agua | `CONFIG.watermark` |
| Encuadre del reel y del cuadrado | `CONFIG.formats.reel` y `CONFIG.formats.square` |

En ambos, baja `camW` para ver más grandes a los personajes o súbelo para alejarlos. `camX` mueve la cámara a los lados.
