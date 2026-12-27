# TraceZones

> **Estado:** activo (en desarrollo)  
> **Última actualización:** 2026-12-26

## Qué es (en 2 líneas)
Plataforma educativa y suite analítica para traders cuantitativos/algorítmicos (*"Tu proceso, no señales"*). Enfoque ético sin venta de humo ni señales: rigor matemático, gestión de riesgo y control de drawdown.

## Equipo
- **Yo:** ingeniería de software.
- **Amigo 1:** creación de cursos y optimización del método.
- **Amigo 2:** marketing.
- *(Todos se apoyan entre sí.)*

## Dónde vive
- **Repositorio / carpeta local:** `C:\Users\Usuario\Desktop\Reposites\Javascript\TraceZones`
- **Dominio / correo:** `tracezones.com` · `hola@tracezones.com` (`ProfeTrader LLC`)
- **Hosting / infra:** Vercel (SPA) · Supabase Cloud (DB, Auth, Storage, Edge Functions) · Cloudflare (DNS + Turnstile) · Hostinger solo buzón `MX`

## Stack / arquitectura clave
- **Frontend:** React 19, Vite 6 (SPA), Tailwind CSS v4 + tokens CSS (`onyx-fintech`), PWA + Capacitor, i18n (ES/EN).
- **Backend & Media:** Supabase Cloud (PostgreSQL + RLS, bucket `designs` con compresión WebP client-side máx. 1200x1200px, Edge Functions) · Bunny.net Stream CDN (fallback YouTube).
- **Pagos & Correo:** PayPal Smart Buttons (USD + Order Bumps) · Resend (transaccional 1-a-1) · Brevo (CRM/listas vía `_shared/brevo.ts`).

## Decisiones importantes
- **Always Dark:** prohibido modo claro; estética terminal cuantitativa con tokens CSS en `src/styles/index.css` y `.tabla-numeros` (`tnum`).
- **Mobile-first (390 px):** targets táctiles ≥ 44x44 px; desktop usa layout tipo tablero.
- **Cumplimiento ético:** prohibido prometer rendimientos garantizados o señales directas (monitor ético en admin).
- **Correo y DNS:** Resend = transaccional, Brevo = marketing (teléfono en `PHONE`, listas vía Secrets); todo DNS en Cloudflare (`DNS only` para correo, nunca Hostinger).
- **Harness / docs del repo:** `AGENTS.md` (reglas base), `SPEC.md` (SDD), `ROADMAP.md`, `PRODUCTION.md` (leer solo si la tarea toca infra/DNS/secrets).
