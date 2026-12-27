# MeTeacher

> **Estado:** en espera  
> **Última actualización:** 2026-12-21

## Qué es (en 2 líneas)
Aplicación en línea de fichas interactivas potenciadas con IA para creación rápida.

## Dónde vive
- **Repositorio / carpeta local:** `jonnyxtar41/metateacer` (`master`) · `C:\Users\Usuario\Desktop\Reposites\Javascript\yoteacher (GH)`
- **URL / despliegue:** `https://meteacher.org` (`www`) · Admin: `https://hq-panel.meteacher.org` · API: `https://api.meteacher.org`
- **Hosting / infra:** Coolify en VPS Contabo (`guias/vps-contabo.md`) · DNS y correo en Hostinger (`ns1/ns2.dns-parking.com`) · Storage en Supabase

## Stack / arquitectura clave
- **Backend (`/back/`):** Django 5 + DRF + Gunicorn, PostgreSQL, `google-genai` · Coolify ID `4` (`watch_paths: back/**`).
- **Frontend (`/front/`):** React 19, Vite 6, TS, Tailwind v4, TanStack Query, nginx · Coolify ID `5` (`watch_paths: front/**`).
- **Admin (`/Admin/`):** React 19, Vite 6, TS, TanStack Query, nginx · Coolify ID `6` (`watch_paths: Admin/**`).
- **Deploy:** automático desde `master` vía GitHub App `coolify-contabo-vps`; SSL automático con Traefik (Let's Encrypt).
- **IA:** integrada vía `proyectos/central-api-gateway.md` (auth `service_key`, secretos `SERVICE_KEY_METEACHER` / `API_KEY_METEACHER`).

## Decisiones importantes
- 2026-12-21 — Migrados `front/` y `Admin/` de Vercel a Coolify en Contabo (cero Vercel).
- 2026-12-21 — DNS devuelto a Hostinger conservando registros de correo (MX, SPF, DKIM, DMARC).
- 2026-12-21 — `watch_paths` separados (`back/**`, `front/**`, `Admin/**`) para evitar rebuilds cruzados.

## Contexto que no debo olvidar
- `Admin/` usa `VITE_API_URL` con `/api/` al final; `front/` sin `/api/`.
