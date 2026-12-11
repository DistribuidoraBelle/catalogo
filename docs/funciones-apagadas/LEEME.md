# Funciones del servidor apagadas

Código de las funciones de Supabase (Edge Functions) que se apagaron el **2026-12-11** en la auditoría de seguridad.
En Supabase siguen existiendo con el mismo nombre, pero ahora solo contestan "Esta función ya no existe" (HTTP 410)
y piden sesión para llegar a eso.

| Función | Qué hacía | Por qué se apagó |
|---|---|---|
| `foto-b64` | Bajaba la imagen de una dirección y la devolvía en base64 (ayuda de una vez para leer una foto) | No pedía clave: cualquiera podía usar el servidor para bajar cosas de otros sitios |
| `webp-prueba` | Prueba vieja: bajaba una dirección y medía la imagen WebP | Igual: sin clave y sin límite de direcciones |
| `revisar-fotos` | Revisión de fotos de productos (fondo, recorte) y guardado en `fotos_revision` | Permisos totales sobre la base y la clave escrita en el código |

Ninguna página, panel ni tarea programada las usaba. La revisión semanal de fotos va por el bot (`belle-whatsapp/revisar-fotos`).

- Los archivos son una copia del código tal como estaba (pasada a mano desde Supabase, no verificada byte a byte).
- En `revisar-fotos/index.ts` la clave está reemplazada por `<<CLAVE-QUITADA>>`: el repo es público.
- **Para volver a usar una:** publicarla de nuevo con ese código, pero antes cambiar el control de acceso
  (pedir `CRON_SECRET` en el encabezado `Authorization`, no una clave escrita en el código) y, en las que bajan
  direcciones, aceptar solo el almacenamiento del proyecto.

Ya estaban apagadas de antes (mismo aviso 410): `fotos-a-jpg`, `belle-webp-fix`, `logo-medir`. `migrar-imagenes` es otro resto de una
sola vez; pide la clave del servidor, así que no es un riesgo, pero tampoco se usa.
