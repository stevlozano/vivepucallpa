# Vive Pucallpa

La Amazonía se vive. Plataforma bilingüe (ES/EN) para conocer, vivir y hacer negocios en Pucallpa.

```bash
npm install
npm run dev   # http://localhost:3000
```

- `/` página principal · `/marca` brand board (3 logotipos, color, tipografía, fotografía, voz) · `/creditos` autores y licencias de las fotos
- Fotos en `public/fotos` (Wikimedia Commons, licencias libres); sus datos en `src/lib/photos.json`
- Textos en `src/lib/content.ts` (añade un idioma copiando el bloque `es`)
- Colores y tipografía en las variables de `src/app/globals.css`
- Animaciones: `motion` + desplazamiento suave con `lenis`; respetan «reducir movimiento»

## Configuración

Copia `.env.example` como `.env.local` y completa los valores (ese archivo nunca se sube al repositorio).

- **Panel `/devpucallpa`**: entra con `ADMIN_PASSWORD`; `SESSION_SECRET` firma la cookie de sesión. Desde ahí se crean, editan, publican, ocultan y eliminan marcas, lugares y eventos.
- **Fotos propias**: el panel las sube directo a Cloudflare R2 con URLs firmadas (`R2_*`). Recuerda configurar el CORS del bucket (PUT desde tu dominio y `localhost`).
- **Mapa**: usa teselas de OpenStreetMap en desarrollo. Para producción define `NEXT_PUBLIC_MAP_TILES` y `NEXT_PUBLIC_MAP_ATTR` con un proveedor con llave (MapTiler, Stadia…).
- **Datos**: con `DATABASE_URL` (Neon / Postgres) van a las tablas `items` y `accounts`, que se crean solas la primera vez trayendo lo que hubiera en R2 o en `data/db.json`. Sin ella, se usan un bucket **privado** de R2 (`R2_DATA_BUCKET`) o, en tu computadora, `data/db.json`.

## App instalable, cuentas y noticias

- **Dos apps instalables**: el sitio (`/manifest.webmanifest`, ícono verde) y el panel (`/devpucallpa.webmanifest`, ícono oscuro «DEV», solo cubre `/devpucallpa`). El service worker (`public/sw.js`) guarda páginas y fotos para usarlas sin conexión; nunca guarda el panel, la API ni `/cuenta`.
- **Cuentas de visitantes** (`/cuenta`): turistas y residentes se registran con correo y contraseña (huella scrypt). Pueden leer las noticias «solo miembros» y guardar eventos y noticias en «Mi agenda». Desde `/devpucallpa/cuentas` se suspenden o eliminan.
- **Noticias** (`/noticias`): se crean en el panel; cada nota elige si la lee todo el mundo o solo los miembros. Para los visitantes sin cuenta, el texto completo de una nota restringida nunca sale del servidor.
