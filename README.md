# Cuenta regresiva de cumpleaños

Abre `index.html` en el navegador. Mantén la carpeta `assets` y el video `gemini_generated_video_6f9d5e83.mp4` junto al HTML para que los estilos, módulos y fondo del Día 8 se carguen correctamente.

## Estructura

- `assets/css/app.css`: estilos y animaciones propias.
- `assets/js/tailwind-config.js`: tema de Tailwind.
- `assets/js/data.js`: textos de ejemplo de los diez días.
- `assets/js/state.js`: estado, fechas, desbloqueo y almacenamiento local.
- `assets/js/countdown.js`: cuenta regresiva, progreso y notificaciones.
- `assets/js/day-four-surprise.js`: sorpresa animada exclusiva del Día 4.
- `assets/js/day-seven-reveal.js`: revelado floral de la foto del Día 7.
- `assets/js/day-nine-dialogue.js`: pregunta y pista interactiva de la víspera, sin adelantar el desbloqueo del Día 10.
- `assets/js/day-eight-memories.js`: recopilación navegable de las cartas de los días 1 al 7, visible en el Día 8.
- `assets/js/day-ten-quiz.js`: cinco preguntas de recuerdos que desbloquean los videos de recompensa del Día 10.
- `assets/js/calendar.js`: calendario y navegación de vistas.
- `assets/js/editor.js`: personalización y descarga de la configuración en JSON.
- `assets/js/celebrations.js`: melodía, confeti, corazones en la última hora y la celebración de la torta al llegar el cumpleaños.
- `assets/js/flower-game.js`: minijuego de flores exclusivo del Día 2.
- `assets/js/app.js`: inicialización y conexión de eventos.

Los scripts se cargan en ese orden desde el HTML para que cada módulo tenga disponibles los datos y funciones que necesita. Tailwind CSS y las fuentes tipográficas se cargan desde internet.

## Fotos y videos por día

Cada día admite una foto en `imageUrl` y un video en `videoUrl` dentro de `assets/js/data.js`. El Día 1 ya muestra `VID_20250816_205323.mp4`; deja ese archivo junto al HTML. Para otros recuerdos, coloca los archivos junto al HTML o en una subcarpeta y escribe una ruta relativa, por ejemplo `recuerdos/foto-dia-2.jpg` o `recuerdos/video-dia-2.mp4`. También puedes usar una URL completa. Conserva los archivos multimedia junto con el HTML y la carpeta `assets` al compartir la aplicación.

## Gran final del Día 10

El Día 10 se desbloquea automáticamente a medianoche local del 10 de diciembre y presenta cinco preguntas sobre los recuerdos de los días anteriores. Al responderlas correctamente se abre el telón del primer video; al avanzar, el telón se cierra y abre el segundo recuerdo. `WhatsApp Video 2026-12-09 at 6.50.52 PM.mp4` y `Mi video.mp4` están conectados en `dayTenRewardVideos` de `assets/js/data.js`. Durante la última hora antes de medianoche caen corazones sobre el calendario, y cuando termina el conteo una torta rebota por la pantalla antes de revelar el saludo de cumpleaños.

## Minijuego del Día 2

La chica se mueve con las flechas del teclado o A/D; en celular puedes mantener presionados los controles en pantalla. Cada flor suma 3 puntos y se gana al alcanzar 100; las flores caen cada vez más rápido.

## Sorpresa del Día 4

Debajo de la dedicatoria del Día 4 aparece el botón «Apretá aquí». La sorpresa muestra un mensaje en una pantalla oscura animada; se vuelve al detalle con «Volver al Día 4» o con la tecla Escape.

## Collage del Día 5

La dedicatoria del Día 5 incluye un collage adaptable con las capturas guardadas en los archivos del proyecto. Mantén esas imágenes junto al HTML para que se muestren correctamente.

## Recopilación del Día 8

El Día 8 reúne como cartas los mensajes de los días 1 al 7 e incluye accesos para volver a sus recuerdos. Debajo aparece la dedicatoria especial. Al abrir el Día 8, el video `gemini_generated_video_6f9d5e83.mp4` se reproduce en silencio y en bucle como fondo; se pausa y oculta al salir de ese día. Mantén el archivo junto al HTML. La recopilación no cambia las fechas normales de desbloqueo.

## Sorpresa del Día 9

La víspera pregunta si está lista para mañana. «Sí» muestra un candado que se puede presionar; tras diez segundos aparece la pista del primer regalo. Es una animación y no desbloquea el Día 10, que conserva su fecha normal.