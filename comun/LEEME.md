# Bloques iguales en todos los juegos

Code Island es la referencia (pedido del profesor, diciembre 2026). Los demás juegos copian de aquí el color, la letra y la forma de los bloques.

| Archivo | Qué hay |
|---|---|
| `bloques.css` | los colores y medidas. Un color se cambia aquí y cambia en todos |
| `taller.css`, `granja.css`, `kipu.css`, `fabrica.css` | cómo los usa cada juego |
| `aplicar.mjs` | los pone en un juego ya armado: `node comun/aplicar.mjs kipu-ecuador/dist/kipu-ecuador.html kipu` |

El Taller, la granja y la fábrica ya los incluyen al armarse. **Kipu se arma en otra rama:** después de armarlo hay que correr `aplicar.mjs`, o vuelve al aspecto anterior.

## Colores

| Color | Qué bloques |
|---|---|
| Amarillo | eventos y mensajes: con qué empieza un programa |
| Naranja claro | control: esperar, esperar hasta, repetir, si |
| Celeste | sensores: medir |
| Naranja fuerte | variables, cuentas y listas |
| Azul | movimiento |
| Verde | acciones |
| Morado | apariencia: decir, imprimir, mascota |
| Rosado | mis bloques y funciones |

## Lógica

- Lo que se repite sin fin se llama «por siempre».
- Se arrastra de la paleta a la hoja. Soltar un bloque fuera de la hoja lo borra; mientras se arrastra, la paleta se pone rosada.
- Ctrl+Z deshace.
- El bloque que está corriendo lleva borde amarillo; el que se tocó, borde de tinta.

Pendiente: en Kipu «enviar mensaje» sigue en Acción (verde) y en Code Island es amarillo. Se cambia en el código de Kipu, porque también cambia de grupo en la paleta.
