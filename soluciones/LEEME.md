# Página de soluciones (solo del profesor)

Una página con todos los ejercicios de todos los juegos ya resueltos, para probarlos uno por uno y marcar «Funciona» o «No funciona».
**No se publica en GitHub:** vive como página privada en la cuenta de Claude del profesor. Aquí solo está el código que la arma, sin respuestas.

    node soluciones/build.mjs                  arma dist/ (está en .gitignore)
    node soluciones/prueba.mjs [juego] [0/3]   abre cada ejercicio y revisa que la solución quede puesta; donde se puede, que gane

Para armarla hacen falta los archivos privados del profesor (`build.mjs` dice cuáles). Las fuentes de Kipu salen de su rama.

| Archivo | Qué hay |
|---|---|
| `pagina.html` | la lista, el juego al lado y las marcas |
| `juegos/comun.js` | cómo se hablan la página y el juego |
| `juegos/*.js` | en cada juego: la lista de ejercicios y cómo abrir uno con su solución |

Después de cambiar un juego o una solución hay que armarla y volver a publicarla en la misma página.
