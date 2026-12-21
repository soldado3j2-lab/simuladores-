# Granja de drones

Juego 3D para aprender a programar con bloques, con el código Arduino al lado. Se entrega **`granja-drones.html`**: un solo
archivo, se abre con doble clic y no usa internet.

- `node build.mjs`: arma `granja-drones.html`.
- `node prueba.cjs [carpeta]`: lo arma, comprueba que cada misión se gana con su solución y no se gana sin el concepto, y prueba
  la pantalla en computadora y celular. Con una carpeta guarda capturas. Debe terminar en 0 fallos.

| Archivo | Qué hace |
|---|---|
| `motor/codigo.js`, `motor/mundo3d.js` | Copias exactas del Banco de Arduino (dic. 2026): bloques → C++ y motor 3D. No se editan aquí |
| `src/misiones.js` | Las misiones y las reglas de la granja, sin pantalla |
| `src/bloques.js` | Los bloques del dron |
| `src/granja.js` | La granja y el dron en 3D (solo datos) |
| `src/juego.js`, `pagina.html`, `estilo.css` | La pantalla |
| `soluciones.json` | Soluciones para las pruebas. **No van dentro del HTML del alumno** |

Para escribir código se usa la skill [Ponytail](https://github.com/DietrichGebert/ponytail): reutilizar primero, lo mínimo que funcione.

Kit de los alumnos: humedad del suelo, nivel de agua, DHT11, LDR, termistor, obstáculos (infrarrojo), sonido, inclinación,
potenciómetro, 6 botones, LED (rojo, amarillo, verde y RGB), 2 zumbadores y display de 7 segmentos. No trae ultrasónico, servo,
bomba, relé ni motor: esos se marcan como simulados.
