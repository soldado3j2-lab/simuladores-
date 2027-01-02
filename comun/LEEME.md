# Lo que comparten todos los juegos: bloques y cuentas

Code Island es la referencia (pedido del profesor, diciembre 2026). Los demás juegos copian de aquí el color, la letra y la forma de los bloques.

| Archivo | Qué hay |
|---|---|
| `bloques.css` | los colores y medidas. Un color se cambia aquí y cambia en todos |
| `taller.css`, `granja.css`, `kipu.css`, `fabrica.css` | cómo los usa cada juego |
| `aplicar.mjs` | los pone en un juego ya armado: `node comun/aplicar.mjs kipu-ecuador/dist/kipu-ecuador.html kipu` |

El Taller, la granja y la fábrica ya los incluyen al armarse. **Kipu se arma en otra rama:** después de armarlo hay que correr `aplicar.mjs`, o vuelve al aspecto anterior.

## Cuentas

| Archivo | Qué hay |
|---|---|
| `cuentas.js`, `cuentas.css` | entrar, crear grupo, guardar en la nube y juntar lo de dos PC. El mismo usuario de Code Island y del Taller |
| `cuentas.mjs` | la ficha de cada juego (granja, kipu, fabrica, equipos) y la función que pone las cuentas en el juego ya armado: `node comun/cuentas.mjs <juego.html> <juego>` |
| `prueba-cuentas.mjs` | `node comun/prueba-cuentas.mjs [juego]`: dos PC del mismo grupo contra la lógica real del servidor |

El juego no sabe de cuentas: guarda como siempre en `localStorage`, y al armarlo su clave pasa por `CUENTAS.clave()`. Si un juego cambia **cómo guarda** (la clave o los nombres de los campos), hay que revisar su ficha. Si guarda un campo nuevo que se gana, súmalo en `mezcla`; si no, cuando dos PC lo cambian a la vez queda el de una.

Kipu recibe las cuentas con `aplicar.mjs`, igual que los bloques. Code Island y el Taller tienen las suyas (`16-cuentas.js` y `66-cuentas.js`).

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

# Cuentas de grupo para cualquier juego

`cuentas-grupo.js` y `cuentas-grupo.css` traen el botón de entrar, las ventanas y el guardado en la nube, con las mismas cuentas de Code Island. Ya lo usa `humanoide/`. Para agregar otro juego:

1. Llamar a `crearCuentas({ juego, clave, boton, datos, poner, mezclar, resumen, hay })`. El ejemplo está al final de `humanoide/src/juego.js`.
2. Poner `COLEGIOS_` y `ROBO_` al armarlo, como en `humanoide/build.mjs`.
3. Agregar su nombre en `JUEGOS_PAGINA`, en `aprende-a-programar/src/js/17-panel.js`, para que salga su columna.

`resumen` devuelve también `hechas` (los ids ganados): con eso sale en Cumplimiento, después de sumarlo en `aprende-a-programar/tools/catalogo.mjs`.

El servidor no se toca: cada juego guarda lo suyo en `estado.juegos` y los demás lo devuelven igual.

La Granja, Kipu, Fábricas y Equipos usan otra forma, `cuentas.mjs` y `cuentas.js`: cada juego va en su propia fila del servidor, así el avance grande no infla la cuenta. Las dos comparten usuario y sesión.
