# Prompt para empezar el juego «Granja de drones 3D» en otro chat

Copia todo lo que está debajo de la línea y pégalo como primer mensaje del chat nuevo.

---

Hola, Claude. Vamos a empezar un proyecto nuevo. Primero lee todo este contexto y **no construyas nada todavía**:
pregúntame las dudas importantes (de 2 a 4 preguntas con opciones, marcando una como «(Recomendado)») y después
escríbeme un plan corto para que lo apruebe.

## Quién soy y cómo me gusta trabajar

- Soy el **Ing. Bryan Guañuna**, profesor de robótica en **Atenas School** y en **INTIYAN** (Ecuador). Mis alumnos van de 11 a 17 años.
- **Háblame en español de Ecuador**, con mensajes cortos, claros y paso a paso. No me gustan las complicaciones ni las explicaciones técnicas largas.
- **Si tienes dudas, pregúntame antes de empezar.** Me gusta elegir entre opciones y que me digas cuál recomiendas.
- Cuando termines algo, **mándame capturas** y dime con honestidad qué probaste de verdad y qué tengo que probar yo a mano.
- Trabajo por pasos: primero el plan, después una versión jugable pequeña, y luego vamos puliendo.

## Lo que ya hice (para que veas mi estilo)

Ya tengo una app terminada: **«Aprende a programar · Robo Misiones»**, en el repositorio
`soldado3j2-lab/simuladores-`, carpeta `aprende-a-programar/`. Es un juego de plataformas 2D donde los alumnos
programan un robot con **bloques tipo Scratch**. Tiene:

- 8 islas, cada una enseña **un concepto** en este orden: eventos y secuencia → tiempo y mensajes → bucles → si y sensores → lógica (y, o, no) → repetir hasta que → variables → funciones con parámetros.
- Niveles que **solo se ganan usando el concepto** de la isla, con una prueba automática que lo comprueba.
- Estilo visual **«cuaderno de aventura»**: papel, tinta café (`#3B2618`), dibujos en acuarela y la letra Baloo 2.
- Cuentas por **grupos de alumnos** con Google Sheets y Apps Script, panel del profesor con notas y una versión del profesor con todas las soluciones (esa versión es privada y nunca se publica).
- Lecciones «📘 Aprende»: explicación con ejemplos de la vida diaria, simulador, ejercicios con bloques, test y nota del grupo sobre 10.

Si te sirve, reutiliza el **editor de bloques y el motor de programas** de ese repositorio (bloques, hilos que
corren a la vez, «al hacer clic en ▶», «por siempre», monitores de variables). En ese mismo repositorio hubo un
juego 2D parecido, **Huerto Bot** (está pausado; ver `docs/JUEGOS.md`): un dron que planta, riega, cosecha y vende.
Tenía 8 misiones: manual, repetir, si ¿está seco?, bucles anidados, una variable que cuenta, agua limitada con
coordenadas, repetir hasta que las monedas pasen de 59 y lluvia al azar con y/o/no.

## Lo que quiero ahora

Un juego para **enseñar a programar**, sin que sea para un curso en particular: **una granja que se automatiza
con drones, en 3D**.

- Los alumnos programan drones (y quizá otras máquinas: riego, tractor, bandas) con bloques para que la granja funcione sola: plantar, regar, cosechar, llevar la cosecha, vender y comprar mejoras.
- Que se sienta como un **juego de verdad**: la granja crece, hay recompensas y la automatización da gusto de ver.
- Referencias del tipo de juego que busco:
  - **Autonauts:** granja 3D de estilo low-poly donde enseñas a los bots y ellos repiten.
  - **The Farmer Was Replaced:** un dron que cultiva con código.
  - **Factorio:** la satisfacción de automatizarlo todo.
  - **Mi propio Huerto Bot.**
  - No copies personajes, nombres ni arte de esos juegos: el mío debe ser original.

## Reglas que no se rompen

1. **Funciona sin internet.** Las computadoras del laboratorio a veces no tienen conexión.
   - Lo que se entrega es **un solo archivo HTML** que se abre con doble clic y que también se publica en GitHub Pages.
   - Nada de CDN, fuentes externas ni `fetch` a otros sitios.
   - Si se usa una librería 3D (por ejemplo Three.js, que tiene licencia MIT), va **incrustada dentro del archivo**.
2. **Tiene que correr en computadoras de laboratorio modestas** y también en celular. Prefiero gráficos simples y bonitos (low-poly) a gráficos pesados.
3. **Todo en español de Ecuador**, tuteando al alumno.
4. **Nada de violencia.**
5. **Mi pedagogía:**
   - un concepto nuevo por misión;
   - el alumno primero **ve el número** (monitores de variables, valores de los sensores) y después lo usa en sus bloques;
   - cada misión tiene meta, explicación, pista y una solución de ejemplo **que gane de verdad**;
   - la misión no se debe poder ganar sin el concepto.
6. **Pruebas automáticas** (con Playwright) que comprueben que cada misión se gana con su solución y que sin el concepto no se gana. Deben quedar en 0 fallos.
7. **Datos de alumnos (son menores):** nunca correo ni foto; las contraseñas solo se guardan como hash con sal. Si después agregamos cuentas, usaremos el mismo sistema de Google Sheets que ya tengo.
8. `localStorage` siempre dentro de `try/catch`.
9. **Personajes:** cada personaje se dibuja o modela **completo**. Ya probé un muñeco armado por piezas sueltas y no me gustó cómo se movía.
10. **Arte:** si hacen falta dibujos, prepárame un **encargo** (una lista con el nombre de cada archivo y la descripción de cada dibujo) para hacerlos yo con IA, como en Robo Misiones.

## Lo que necesito que me preguntes primero

- **En qué repositorio va:** uno nuevo, o como juego nuevo dentro de `aprende-a-programar`.
- **Cómo se ve:** low-poly de bloques, caricatura suave, u otro estilo, y cómo es la cámara (isométrica fija que se puede girar, libre…).
- **Cómo se programa:** solo bloques, o bloques con una vista del mismo código en texto (Python o JavaScript) para los más grandes.
- **Cómo es la progresión:** misiones con un concepto cada una, o una granja abierta con objetivos que se van desbloqueando.

Después de mis respuestas: un plan corto de las misiones (qué concepto enseña cada una) y de la parte técnica,
y luego una **primera versión jugable pequeña**: la granja en 3D, un dron, 3 bloques y una misión. Mándame
capturas para ver si me gusta el estilo antes de seguir.
