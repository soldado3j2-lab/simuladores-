# Juegos con soluciones, para que el profesor pruebe (temporal)

`probar/` son los mismos juegos de los alumnos, con todo abierto y cada ejercicio con su solución ya puesta.
Se abre en `https://soldado3j2-lab.github.io/simuladores-/probar/`. La portada de los alumnos no la enlaza y los buscadores no la guardan, pero quien tenga la dirección la puede abrir.
El profesor pidió publicarla aunque el repositorio sea público. **Al terminar de probar se borra la carpeta `probar/`.**

    node soluciones/build.mjs                  arma probar/
    node soluciones/build.mjs code             arma solo Code Island (no pide los archivos privados de los demás)
    node soluciones/build.mjs equipos          arma solo Equipos de Robots (no toca la portada)
    node soluciones/prueba.mjs [juego] [0/3]   abre cada ejercicio, revisa que la solución quede puesta y, donde se puede, que gane

Para armarla hacen falta los archivos privados del profesor (`build.mjs` dice cuáles). Las fuentes de Kipu salen de su rama.
Usa otras claves de guardado y no se conecta a las cuentas: no toca el avance de los alumnos.

`juegos/*.js` es lo único que se agrega a cada juego: abrir los candados y cargar la solución. En la Fábrica y en Equipos de Robots lo hace `build.mjs`.

En `probar/equipos.html` la respuesta se pone cada vez que se abre una misión, y también se ven los programas de los robots que ya vienen listos. «De nuevo» deja el ejercicio como lo recibe el alumno.

`probar/taller-facil.html` es otra versión del Taller, con respuestas más sencillas (`juegos/taller-facil.js`): programas cortos, con funciones de nombre claro. La completa sigue en `probar/taller.html`.
