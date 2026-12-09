# Agenda Web · Luis & Loly

Aplicación web sencilla y profesional para gestionar tareas y anuncios compartidos.

## Funciones principales

- **Página principal (`/`)**: Muestra todas las tareas creadas con su indicador de urgencia (verde = poco urgente, amarillo = medio urgente, rojo = muy urgente), autor (`Luis` o `Loly`), fecha, filtros y acciones para **Completar**, **Modificar** o **Eliminar**. También muestra los anuncios activos.
- **Crear tarea (`/crear-tarea`)**: Formulario completo con título obligatorio, descripción opcional, creador (`Luis` / `Loly`), nivel de urgencia y calendario interactivo.
- **Anuncios (`/anuncios`)**: Tablón para crear, modificar y eliminar anuncios (título, descripción, fecha con calendario interactivo y creado por `Luis` / `Loly`).
- **Historial (`/historial`)**: Registro de tareas completadas con opción para restaurarlas a pendientes o eliminarlas definitivamente.

## Desarrollo local

```bash
npm install
npm run dev
```

## Subir a GitHub y desplegar en Vercel

1. Inicializa o sube el repositorio a GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Agenda web"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/TU-REPOSITORIO.git
   git push -u origin main
   ```
2. Entra en [vercel.com](https://vercel.com), pulsa **Add New Project** e importa tu repositorio de GitHub.
3. Vercel detectará automáticamente **Vite** (`npm run build` y carpeta de salida `dist`). El archivo `vercel.json` incluido asegura que todas las rutas funcionen sin errores 404 al recargar.
4. Pulsa **Deploy**.
