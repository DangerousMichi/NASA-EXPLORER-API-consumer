# NASA Explorer — Guía de Construcción con Agentes

## 🎯 Objetivo del proyecto
Dashboard en Next.js que consume dos endpoints de NASA Open APIs:
- **APOD** (Astronomy Picture of the Day) con selector de fecha
- **Mars Rover Photos** (rover Curiosity) en galería

Estética: dark UI, acentos cyan (`#22d3ee`), fondo `#0a0e17`.

## 🧱 Stack
- Next.js 14+ (App Router)
- TypeScript
- Fetch nativo (sin librerías extra de HTTP)
- Sin base de datos — todo consumo en vivo de la API externa

## 📁 Estructura objetivo

nasa-explorer/
├── app/
│ ├── api/
│ │ └── nasa/
│ │ ├── apod/route.ts
│ │ └── mars/route.ts
│ ├── page.tsx
│ └── layout.tsx
├── .env.local
├── .env.example
└── README.md


## 🔑 Variables de entorno

NASA_API_KEY=tu_key_de_https://api.nasa.gov

Si no hay key, usar `DEMO_KEY` como fallback (ya contemplado en el código).

---

## 🤖 Subagentes y responsabilidades

### 1. Agente de Setup (`setup-agent`)
**Tarea:** inicializar el proyecto y dependencias.
**Prompt sugerido:**
> "Crea un proyecto Next.js 14 con TypeScript y App Router llamado `nasa-explorer`. No instales librerías de UI adicionales. Genera `.env.example` con la variable `NASA_API_KEY`. Verifica que `npm run dev` levante sin errores antes de continuar."

### 2. Agente de Backend/API (`api-agent`)
**Tarea:** crear las rutas proxy que consumen NASA sin exponer la key en el cliente.
**Prompt sugerido:**
> "Crea dos route handlers en `app/api/nasa/`: uno para `/planetary/apod` (con parámetro opcional `date`) y otro para `/mars-photos/api/v1/rovers/curiosity/photos` (con parámetro `sol`, default 1000, limitando a 12 resultados). Usa `process.env.NASA_API_KEY` con fallback a `DEMO_KEY`. Maneja errores devolviendo status y mensaje claro si la petición a NASA falla."

**Criterio de aceptación:** `curl http://localhost:3000/api/nasa/apod` devuelve JSON válido con `title`, `url`, `explanation`.

### 3. Agente de UI/Frontend (`ui-agent`)
**Tarea:** construir `app/page.tsx` con la estética dark/cyan.
**Prompt sugerido:**
> "Construye un client component en `app/page.tsx` con dos secciones: (1) APOD con input de fecha y botón de búsqueda, mostrando imagen o iframe si es video, título, fecha y explicación; (2) galería en grid responsive de fotos de Mars Rover con nombre de cámara. Paleta: fondo `#0a0e17`, acentos `#22d3ee`, tarjetas `#111827` con borde `#1e293b`. Sin librerías de estilos externas, solo inline styles o CSS modules."

### 4. Agente de QA / Pruebas (`qa-agent`)
**Tarea:** validar el flujo completo antes de grabar el video de entrega.
**Prompt sugerido:**
> "Verifica: (1) la app carga sin errores en consola, (2) el selector de fecha en APOD trae una imagen distinta al cambiar la fecha, (3) la galería de Marte muestra 12 fotos con su cámara, (4) si `NASA_API_KEY` no existe, la app sigue funcionando con `DEMO_KEY` sin crashear. Reporta cualquier fallo con el paso exacto para reproducirlo."

### 5. Agente de Documentación (`docs-agent`)
**Tarea:** generar el `README.md` del repo.
**Prompt sugerido:**
> "Genera un README.md con: descripción del proyecto, APIs consumidas y por qué se eligieron, instrucciones de instalación (`npm install`, configurar `.env.local`, `npm run dev`), y una sección de 'Consideraciones' explicando que NASA Open APIs no requiere OAuth ni cuenta de pago, a diferencia de otras APIs evaluadas en la investigación (Apple Music, Spotify)."

---

## ✅ Checklist de entrega
- [ ] `npm run dev` corre sin errores
- [ ] APOD responde con imagen real de NASA
- [ ] Galería de Marte muestra fotos reales
- [ ] `.env.local` en `.gitignore` (nunca subir la key real)
- [ ] Video corto grabado mostrando: cambio de fecha en APOD + scroll de galería de Marte
- [ ] Documento de investigación (4 APIs) adjunto junto con el video

## 📝 Notas para el agente
- No usar librerías externas de fetching (axios, swr) — el fetch nativo es suficiente para este alcance.
- No commitear `.env.local`.
- Mantener los route handlers como proxy: el frontend nunca debe llamar directo a `api.nasa.gov` para no exponer la key.