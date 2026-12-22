# Granja de drones

Juego 3D para aprender a programar con bloques, con el código Arduino al lado. Se entrega **`granja-drones.html`**: un solo
archivo, se abre con doble clic y no usa internet.

- `node build.mjs`: arma `granja-drones.html`.
- `node prueba.cjs [carpeta]`: lo arma, comprueba que cada misión se gana con su solución y no se gana sin el concepto, y prueba
  la pantalla en computadora y celular. Con una carpeta guarda capturas. Debe terminar en 0 fallos.

| Archivo | Qué hace |
|---|---|
| `motor/codigo.js`, `motor/mundo3d.js` | Copias exactas del Banco de Arduino (dic. 2026): bloques → C++ y motor 3D. No se editan aquí |
| `src/misiones.js` | Las misiones, las reglas y las listas de cultivos, animales, drones y mascotas (valores, tiempos y qué misión los abre) |
| `src/bloques.js` | Los bloques del dron y de la mascota |
| `src/granja.js` | La granja, plantas, animales, drones y mascotas en 3D (solo datos) |
| `src/juego.js`, `pagina.html`, `estilo.css` | La pantalla |
| `soluciones.json` | Soluciones para las pruebas. **Privado:** no está en GitHub ni dentro del HTML; hay que copiarlo a mano para usar `prueba.cjs` |

El avance del alumno se guarda solo en su navegador (`granjaDrones.v2`), sin nombres. Las misiones se abren en orden; «Mi granja» (modo
libre) está abierta desde el comienzo, empieza pequeña y sube un nivel con cada misión ganada.

**Monedas:** cada misión paga una vez y «Mi granja» paga solo lo que se supera el récord, así que repetir no da más. Ganar misiones
abre cosas en la tienda y las monedas las compran. Precios, valores y tiempos están al comienzo de `src/misiones.js`.

Para escribir código se usa la skill [Ponytail](https://github.com/DietrichGebert/ponytail): reutilizar primero, lo mínimo que funcione.

Kit de los alumnos: humedad del suelo, nivel de agua, DHT11, LDR, termistor, obstáculos (infrarrojo), sonido, inclinación,
potenciómetro, 6 botones, LED (rojo, amarillo, verde y RGB), 2 zumbadores y display de 7 segmentos. No trae ultrasónico, servo,
bomba, relé ni motor: esos se marcan como simulados.
