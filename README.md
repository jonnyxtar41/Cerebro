# Cerebro

Mi cuaderno personal y base de contexto en Markdown (compatible con Obsidian, VS Code y Antigravity), respaldado en un repositorio privado de GitHub.

> **¿Cómo funciona?** No quiero construir una app nueva ni sobrecomplicar esto. Este repositorio es la memoria de contexto que me ayuda a recordar lo importante, ver mi realidad con claridad y trabajar junto a la IA como si fuera mi **agente personal / gabinete**.

## División de responsabilidades

- **Zion (app propia v0.1):** *qué hacer y cuándo* (Kanban, lista, agenda, Gantt).
- **Cerebro (esta carpeta):** *qué es, cómo funciona, dónde vive, qué decidí y cuál es mi realidad actual*.
- **Mi cerebro (Google Docs):** resumen móvil a la mínima expresión y captura rápida diaria.
- **Gestor de contraseñas:** *secretos* (contraseñas, tokens, llaves privadas). **Nunca** se guardan aquí.

## Mapa del repositorio

```text
Cerebro/
├── README.md                    # Este mapa
├── AGENTE.md                    # Instrucciones para cualquier IA que lea este Cerebro
├── personal/
│   ├── perfil-y-prioridades.md  # Quién soy, realidad actual, metas y criterios vivos
│   ├── rutinas.md               # Rutinas y ritmos que sí me funcionan
│   └── registro-semanal.md      # Revisión semanal corta de avances y enfoque
├── proyectos/
│   ├── _plantilla.md            # Molde para nuevos proyectos
│   ├── zion.md
│   ├── meteacher.md
│   ├── eduworld.md
│   ├── tracezones.md
│   ├── the-vault.md
│   ├── casa.md                  # Ficha del proyecto de casa (3 plantas)
│   └── casa/                    # prototipo/, estado-actual/, anteproyecto/
├── guias/
│   ├── _plantilla-guia.md       # Molde para guías operativas/técnicas
│   └── vps-contabo.md           # VPS Contabo (Coolify, MeTeacher, Supabase)
└── notas/
    └── inbox.md                 # Captura rápida al vuelo
```

## Cómo llamarlo desde otro proyecto o chat

Solo pide al agente:

> "Lee `C:\Users\Usuario\Desktop\Reposites\Cerebro\AGENTE.md`, `personal/perfil-y-prioridades.md` y el archivo del proyecto que necesites para tener contexto antes de responder."

## Rutina mínima para mantenerlo vivo

1. **Cuando cambie algo importante:** tíralo en `notas/inbox.md` o pídele a la IA que actualice la ficha correspondiente.
2. **Una vez por semana (5 minutos):** vacía `notas/inbox.md`, anota lo clave en `personal/registro-semanal.md` y sube los cambios a GitHub (`git add .`, `git commit -m "update"`, `git push`).
3. **Regla de oro:** si un dato no te ahorra tiempo dentro de un mes, no hace falta escribirlo. Se construye poco a poco.
