# Cuenta regresiva de cumpleaños

Abre `cuenta_regresiva_de_cumplea_os_1_10_dic.html` en el navegador. Mantén la carpeta `assets` junto al HTML para que los estilos y módulos se carguen correctamente.

## Estructura

- `assets/css/app.css`: estilos y animaciones propias.
- `assets/js/tailwind-config.js`: tema de Tailwind.
- `assets/js/data.js`: textos de ejemplo de los diez días.
- `assets/js/state.js`: estado, fechas, desbloqueo y almacenamiento local.
- `assets/js/countdown.js`: cuenta regresiva, progreso y notificaciones.
- `assets/js/calendar.js`: calendario y navegación de vistas.
- `assets/js/editor.js`: personalización y descarga de la configuración en JSON.
- `assets/js/celebrations.js`: melodía y confeti.
- `assets/js/app.js`: inicialización y conexión de eventos.

Los scripts se cargan en ese orden desde el HTML para que cada módulo tenga disponibles los datos y funciones que necesita. Tailwind CSS y las fuentes tipográficas se cargan desde internet.

## Fotos y videos por día

Cada día admite una foto en `imageUrl` y un video en `videoUrl` dentro de `assets/js/data.js`. El Día 1 ya muestra `VID_20250816_205323.mp4`; deja ese archivo junto al HTML. Para otros recuerdos, coloca los archivos junto al HTML o en una subcarpeta y escribe una ruta relativa, por ejemplo `recuerdos/foto-dia-2.jpg` o `recuerdos/video-dia-2.mp4`. También puedes usar una URL completa. Conserva los archivos multimedia junto con el HTML y la carpeta `assets` al compartir la aplicación.