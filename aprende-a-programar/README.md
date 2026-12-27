# Aprende a programar

Videojuegos para aprender a programar con bloques, uno por curso, de 8.º EGB a 3.º BGU. Funciona sin internet.

- **Jugar:** abre `dist/aprende-a-programar.html` en Chrome. Ese archivo único es el que se entrega para usar sin internet. En GitHub Pages los enlaces abren `dist/web/`, que carga los dibujos aparte y abre mucho más rápido.
- **Volver a generar el archivo único** después de cambiar algo en `src/`: `python build.py`.
- **Seguir desarrollando con Claude Code:**
  1. Descomprime esta carpeta donde quieras trabajar.
  2. Abre una terminal en la carpeta y escribe `claude`.
  3. Pega el mensaje de `PROMPT-INICIAL.md`.
- **Probar todas las misiones automáticas:**
  ```
  pip install playwright
  python -m playwright install chromium
  python tests/probar_soluciones.py
  ```

Documentación: `CLAUDE.md` (contexto y reglas), `docs/PLAN.md` (plan pedagógico), `docs/ARQUITECTURA.md` (código), `docs/JUEGOS.md` (detalle de cada juego).
