# Skills externas (copiadas tal cual, licencia Apache 2.0)

| Skill | Origen | Para qué la usamos |
|---|---|---|
| `level-design` | github.com/gamedev-skills/awesome-gamedev-agent-skills | medir el salto real, ritmo (enseñar → practicar → giro → prueba), que no haya trampas sin salida |
| `platformer` | ídem | sensación del salto (coyote time, buffer), tamaño de huecos según el alcance medido |
| `game-feel` | ídem | «jugo»: polvo, temblor, pausa al golpear |
| `game-ui-ux` | ídem | menús y HUD: tamaño de letra, contraste, foco con teclado |
| `frontend-design` | github.com/anthropics/skills | dirección visual de la portada y las pantallas |

Las de Godot/Unity traen ejemplos en GDScript: aquí se aplican las ideas al motor JS (`10-motor.js`).
Encontradas con `npx skills find` (diciembre 2026).

## Skills de diseño (diciembre 2026, no se suben a git)

Instaladas con `npx skills add <origen> -y -a claude-code`; `skills-lock.json` guarda la versión exacta. Para reinstalarlas en otra PC: `npx skills add nextlevelbuilder/ui-ux-pro-max-skill`, `npx skills add omer-metin/skills-for-antigravity --skill game-ui-design`, `npx skills add vercel-labs/agent-skills --skill web-design-guidelines`, `npx skills add hoodini/ai-agents-skills --skill mobile-responsiveness` (versión para celular) y `npx skills add mengto/skills --skill test-playable-web-games` (probar el juego en PC, táctil vertical y horizontal).

| Skill | Para qué la usamos |
|---|---|
| `ui-ux-pro-max` | buscar estilos, paletas y letras para niños (de ahí salió Baloo 2) |
| `game-ui-design` | menús de juego y mapa de mundos |
| `web-design-guidelines` | revisar accesibilidad y contraste |
| `systematic-debugging`, `writing-plans`, `verification-before-completion` (obra/superpowers: `npx skills add obra/superpowers@<nombre> -y`) | medir la causa antes de arreglar, escribir el plan y verificar con pruebas antes de decir «listo» (se usaron para el lag en PC, `docs/superpowers/plans/`) |

Letra **Baloo 2** (Ek Type, licencia SIL Open Font License, `src/assets/fuentes/OFL-Baloo2.txt`): va incrustada en el HTML, no se descarga.
