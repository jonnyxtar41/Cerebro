# The Vault

> **Estado:** terminado  
> **Última actualización:** 2026-12-24

## Qué es (en 2 líneas)
App móvil (Android/Web) offline y Zero-Knowledge para guardar contraseñas, suscripciones y códigos 2FA cifrados en el dispositivo.

## Dónde vive
- **Repositorio / carpeta local:** `c:\Users\Usuario\Desktop\Reposites\Javascript\the-vault`
- **URL / despliegue:** *(por anotar)*
- **Hosting / infra:** N/A (offline en dispositivo)
- **Gestión de tareas:** Zion

## Stack / arquitectura clave
- React 19 + Vite + Tailwind v4 + Capacitor 8 + SQLite.
- **Bóveda:** historial de contraseñas, búsqueda, categorías y compartición `.vlt-share` (clave efímera o texto plano).
- **2FA:** TOTP/HOTP, escáner QR, calibración de hora y copiado con auto-limpieza.
- **Suscripciones:** gastos recurrentes y alertas locales de cobro.
- **Seguridad:** AES-256-GCM, PBKDF2, biometría, códice de 12 palabras y bloqueo de capturas.
- **Respaldos:** exportación/importación `.vlt`, JSON, CSV y HTML offline.

## Decisiones importantes
- *(Por anotar poco a poco.)*

## Contexto que no debo olvidar
- Offline y Zero-Knowledge: sin servidor propio.
