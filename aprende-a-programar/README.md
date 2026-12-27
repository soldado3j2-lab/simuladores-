# Aprende a programar

Videojuegos para aprender a programar con bloques. Hoy se publica **Robo Misiones** (8.º EGB); los demás juegos siguen en el código
(`docs/JUEGOS-PAUSADOS.md`). Funciona sin internet.

- **Jugar sin internet:** abre `dist/aprende-a-programar.html` en Chrome. En la página se entra por la portada (`../index.html`).
- **Volver a generar los archivos de `dist/`** después de cambiar algo en `src/`: `python build.py`.
- **Probar todas las misiones automáticas:**
  ```
  pip install playwright
  python -m playwright install chromium
  python tests/probar_soluciones.py
  ```

| Carpeta | Qué hay |
|---|---|
| `src/` | el código del juego, los estilos y el arte |
| `dist/` | los archivos listos para jugar sin internet: uno por colegio y uno sin cuentas |
| `dist/web/` | el mismo juego para la página, uno para todos los colegios: carga los dibujos aparte y abre más rápido |
| `config/`, `servidor/` | cuentas de los colegios y cómo instalarlas (`servidor/LEEME.md`) |
| `tests/`, `tools/` | pruebas y herramientas de arte y fichas |
| `docs/` | planes y guías; lo que ya no se usa está en `docs/archivo/` |

Documentación: `CLAUDE.md` (contexto y reglas), `docs/PLAN.md` (plan pedagógico), `docs/ARQUITECTURA.md` (código), `docs/JUEGOS.md` (detalle de cada juego), `docs/PENDIENTES.md` (lo que falta).
