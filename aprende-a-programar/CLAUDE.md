# Aprende a programar — contexto para Claude Code

App educativa para aprender a programar con **bloques tipo Scratch**. Hay **un videojuego por curso** y cada juego tiene misiones progresivas. La hace el **Ing. Bryan Guañuna**, profesor de robótica de Atenas School (Ecuador), para estudiantes de 8.º EGB a 3.º BGU (de 11 a 17 años).

Todo el texto de la interfaz va en **español de Ecuador**, tuteando al alumno. Habla en español con el profesor.

## Reglas que no se rompen

1. **Funciona sin internet.** Las computadoras del laboratorio a veces no tienen conexión. No se usan CDN, fuentes externas, `fetch` a otros sitios ni módulos ES que fallen con `file://`. Lo que se entrega es **un solo archivo HTML** que se abre con doble clic y que también se publica en **GitHub Pages**.
2. **Una sola app con menú por curso.** Cada curso tiene su juego, y todos comparten el mismo editor de bloques y el mismo motor de programas.
3. **Patrón de cada juego:**
   - **Mundo 1 = entrenamiento con teclado.** El código **se borra en cada misión** (`persist:false` en el mundo), para que los alumnos vuelvan a programar el movimiento hasta aprenderlo.
   - **Mundos siguientes:** el robot conserva su programa en la pestaña **«🤖 Mi robot»**, que se guarda entre misiones. La pestaña **«📍 Este nivel»** sirve para el código de una sola misión.
   - **Un concepto nuevo por misión**, con su pista, su solución de ejemplo (`sol`) y un modo libre o de batalla.
   - Primero se juega **a mano** y después el robot **actúa solo** con sensores.
4. **Las misiones deben poder ganarse con su solución.** Después de cualquier cambio de juego o de motor, corre `python tests/probar_soluciones.py`.
5. **Nada de violencia gráfica.** Los robots usan orbes de energía, se "congelan" o se "apagan" y reaparecen.
6. **Pedagogía del profesor:** el monitor serie y los monitores de variables son clave. El alumno primero ve el número que da un sensor y después lo usa en sus bloques. En los juegos con electrónica, cada sensor debe manejar algo concreto, como un LDR para un poste de luz.
7. **Si hay dudas sobre lo que pide el profesor, pregúntale antes de empezar.**
8. `localStorage` siempre va dentro de `try/catch`. La clave es `robomisiones_v1`; no la cambies sin migrar los datos.

## Estado actual (diciembre 2026)

| Curso | Juego | Mundos y misiones | Conceptos |
|---|---|---|---|
| 8.º EGB | **Robo Misiones** (plataformas lateral, cooperativo de 2 en una PC) | Pradera, Cueva, Hielo y Fábrica volcán · 21 misiones · 4 jefes | eventos, parámetros, bucles, condiciones, sensores |
| 9.º EGB | **Huerto Bot** (granja vista desde arriba con un dron) | La granja y El mercado · 8 misiones | bucles anidados, variables y monitor, operadores, «repetir hasta que», coordenadas, azar |
| 10.º EGB | **Brawl Bots** (arena vista desde arriba, orbes de energía) | Entrenamiento, La arena y La liga · 8 misiones + Modo batalla | distancias, si/si no, energía, mensajes, bloques propios, súper |
| 1.º BGU | **Fútbol Bots** (cancha vista desde arriba, 2 contra 2) | Entrenamiento, Coordenadas y ángulos, La liga · 7 misiones + Partido | coordenadas, ángulos, máquina de estados, roles, funciones con parámetro |
| 2.º BGU | Robo Royale | pendiente | listas, búsqueda de caminos, estrategia |
| 3.º BGU | **Ciudad Tycoon** (ciudad vista desde arriba; el alumno programa la central) | Entrenamiento, Casa inteligente y La ciudad · 8 misiones + Ciudad completa | actuadores, LDR y monitor serie, umbral, histéresis, sensor magnético, escenas con funciones, **código Arduino junto a los bloques** |

Los extras para después (simuladores Pro): Ciudad de LEDs, Explorador, Fábrica 4.0, Rover Pro y Casa Inteligente. Ver `docs/PLAN.md`.

## Estructura

```
src/index.html                 ← HTML de la app; carga css/app.css y js/*.js (se abre con doble clic para desarrollar)
src/css/app.css                ← estilos
src/js/NN-*.js                 ← el código, en scripts clásicos que comparten variables globales (el orden importa)
build.py                       ← une todo en dist/aprende-a-programar.html
dist/aprende-a-programar.html  ← LO QUE SE ENTREGA: un solo archivo, sin internet (se sube a git)
tests/probar_soluciones.py     ← corre build.py y simula cada misión automática con su solución
docs/PLAN.md                   ← plan pedagógico, juegos por curso y pendientes
docs/ARQUITECTURA.md           ← cómo está hecho el código y cómo extenderlo
docs/JUEGOS.md                 ← detalle de cada juego: misiones, bloques y ajustes
.claude/skills/nuevo-juego/    ← skill con los pasos para agregar el juego de un curso
```

Lee `docs/ARQUITECTURA.md` antes de tocar el motor o el editor.

## Cómo probar

- **Después de cada cambio:** `python build.py` para regenerar `dist/aprende-a-programar.html` (las pruebas lo hacen solas).
- **A mano:** abre `src/index.html` o `dist/aprende-a-programar.html` en Chrome. En el mapa, el **Modo profesor** desbloquea todas las misiones.
- **Automático:** `pip install playwright && python -m playwright install chromium`, y luego `python tests/probar_soluciones.py [robo|huerto|brawl|futbol] [--src]`. Sin `--src` construye y prueba el `dist`; con `--src` prueba los archivos separados. El script simula los juegos sin dibujarlos y prueba cada misión hasta 3 veces porque la IA rival y el clima tienen azar. Las misiones con teclado y los jefes salen como «manual»: el profesor tiene que jugarlas.
- Para mirar el resultado, toma capturas con Playwright (`page.locator('#game').screenshot(...)`).

## Pendientes priorizados

1. ~~Dividir `src/index.html` y crear `build.py`~~ ✅ hecho (diciembre 2026).
2. ~~Ciudad Tycoon (3.º BGU)~~ ✅ hecho (diciembre 2026). Falta que el profesor juegue las misiones 1 y 2 (con teclado) y revise los textos.
3. **Robo Royale (2.º BGU)**: es el siguiente juego. Sigue la skill `nuevo-juego`.
4. **Torneo en línea** (el profesor lo pidió): ranking del curso donde cada alumno sube su programa. Necesita internet y un backend sencillo; el resto de la app sigue funcionando sin conexión. Hay que diseñarlo con el profesor antes de construir.
5. **Ajustes de dificultad:** jugar a mano los 4 jefes de Robo Misiones (solo se probaron simulando golpes). El rival «Profe» de Brawl Bots es demasiado fácil. La misión 7 de Fútbol a veces se pierde por azar.
6. **Mejoras del editor:** deshacer (Ctrl+Z), guardar y abrir el proyecto en `.json`, ejecución paso a paso, 3 estrellas por misión, tutorial animado en la misión 1 y editor de niveles.
7. **Gráficos:** todo se dibuja con canvas. Si el profesor trae PNG de Canva (personajes de unos 200×200 px con fondo transparente), se incrustan como data URI para que la app siga funcionando sin internet.
