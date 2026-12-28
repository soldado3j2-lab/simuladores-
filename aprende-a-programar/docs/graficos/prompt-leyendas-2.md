# Leyendas, encargo 2: todo lo de Cantuña que aún está dibujado con código

Son **16 dibujos**. Los pedidos (prompt, guía y referencias) están en `tools/paquete_arte_nawpa.py`, que arma el zip para el profesor:

    python tools/paquete_arte_nawpa.py CARPETA_DE_LOS_PNG_ORIGINALES SALIDA.zip [captura.png ...]

El zip trae una carpeta por dibujo (`PROMPT.txt`, `guia.png`, `estilo_*.png`), el juego y un `LEEME.txt`. El profesor devuelve cada uno como `RESULTADO.png` en su carpeta.

- Los personajes y objetos vienen en **hojas**: una sola imagen con varias casillas, en el orden del prompt. Así el personaje sale igual en todas las poses.
- Las piezas de la iglesia (11 a 16) calcan `nwFachada()` (`53-iglesia.js`): mismas medidas, para que encajen.
- Se piden con **luz neutra**: la noche, las antorchas y los brillos los pone el juego (`61-luces.js`).
- Si el fondo no viene transparente, viene magenta liso (`#FF00FF`) y se quita al importar.
- Los 3 fondos y Cantuña quieto (encargo 1) se quedan como están: son el estilo que se copia.

## Al recibirlos

    python tools/hojas_nawpa.py CARPETA_CON_LOS_RESULTADOS

Recorta cada pose, arma `src/assets/nawpa/hoja_*.webp` y escribe `src/js/nawpa/49-hojas.js`. En el juego se pintan con `nwPose(hoja, pose)` (`54-dibujo.js`).

- Recibidos y puestos: 01, 02 y 03 (2026-12-28). Faltan del 04 al 16.
