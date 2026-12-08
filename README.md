# Portal de equipos (React + Supabase)

## 1. Base de datos
En el SQL Editor de Supabase ejecuta, en orden:
1. `esquema_multitenant.sql` (el del paso anterior)
2. `sql/02_vista_publica.sql`

En **Authentication → Providers → Email** desactiva "Confirm email" mientras practicas
(así puedes registrarte y entrar de inmediato).

## 2. Variables de entorno
```
cp .env.example .env
```
Llena `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (Project Settings → API).

## 3. Correr
```
npm install
npm run dev
```

## 4. Publicar en internet (para mandar links a clientes)
Sube la carpeta a GitHub y conéctala a Vercel o Netlify (build: `npm run build`, salida: `dist`).
Los archivos `vercel.json` y `public/_redirects` ya hacen que los links `/p/...` funcionen.

## Rutas
- `/login`          registro e inicio de sesión
- `/`               tus equipos, crear equipo, unirte con código
- `/equipo/:id`     publicaciones del equipo (botón Publicar, comentarios, link, vista cliente)
- `/p/:token`       página pública para clientes, solo lectura, sin cuenta
