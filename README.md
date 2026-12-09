# Agenda Web · Luis & Loly

Aplicación web sencilla y profesional para gestionar tareas y anuncios compartidos entre **Luis** y **Loly**, sincronizada entre todos los dispositivos mediante **Neon Postgres** y **Vercel Serverless Functions**.

## Funciones principales

- **Página principal (`/`)**: Muestra todas las tareas pendientes con su indicador de urgencia (verde = poco urgente, amarillo = medio urgente, rojo = muy urgente), autor (`Luis` o `Loly`), fecha, filtros y acciones para **Completar**, **Modificar** o **Eliminar**. También muestra los anuncios publicados.
- **Crear tarea (`/crear-tarea`)**: Formulario con título obligatorio, descripción opcional, creador (`Luis` / `Loly`), nivel de urgencia y calendario interactivo.
- **Anuncios (`/anuncios`)**: Tablón para crear, modificar y eliminar anuncios (título, descripción, fecha con calendario interactivo y creado por `Luis` / `Loly`).
- **Historial (`/historial`)**: Registro de tareas completadas con opción para restaurarlas a pendientes, eliminarlas o vaciar el historial.
- **Base de datos compartida (`/api/tasks`, `/api/announcements`)**: Las tablas `tasks` y `announcements` se crean automáticamente en Neon Postgres en la primera petición.

## Desarrollo local

1. Copia `.env.example` a `.env.local` y pega tu `DATABASE_URL` de Neon.
2. Ejecuta:

```bash
npm install
npm run dev
```

## Subir a GitHub y desplegar en Vercel

1. Sube el código a GitHub (el archivo `.env.local` está ignorado en `.gitignore` para no exponer credenciales):
   ```bash
   git init
   git add .
   git commit -m "Agenda web con Neon Postgres"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/TU-REPOSITORIO.git
   git push -u origin main
   ```
2. En tu proyecto de Vercel, asegúrate de tener conectada tu base de datos **Neon Postgres** (esto añade automáticamente `DATABASE_URL` y `POSTGRES_URL` en las variables de entorno del proyecto).
3. Haz **Deploy** (o un nuevo push a `main` si ya está conectado). Vercel detectará Vite y publicará también las funciones de `/api/*`.
