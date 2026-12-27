# Plan: juegos para 2 personas (9.º, 10.º y 3.º BGU) · aprobado, diciembre 2026

> **Avance:** Brawl Bots para 2 ya tiene el mundo «Juego en pareja» (bp1 a bp5), el robot de práctica y el rival Profe más difícil (ver `docs/JUEGOS.md`). El código de duelo entre PCs ya está (`45-duelo.js`). El Aprende de 10.º ya está (5 lecciones y 20 ejercicios con bloques, `46-aprende-brawl.js`). Falta: arte nuevo (encargo 23). **Cocina Bot (9.º) ya se puede jugar completo** (8 mundos, 8 clientes exigentes, duelo y cocina libre; `47-cocina.js`): falta el arte en acuarela. El Aprende de 9.º ya está (7 lecciones y 28 ejercicios con bloques, `48-aprende-cocina.js`). Cambios frente al plan: el duelo dura 90 segundos y en la despensa se compra con un bloque, sin caminar a la tienda.

**Elección del profesor:**
- **9.º:** Cocina Bot (nuevo).
- **10.º:** Brawl Bots para 2 (ya existe).
- **3.º BGU:** «Dos placas que hablan», pero **como juego de verdad**, no como simulador.

## Lo que comparten los tres

- **Dos jugadores en la misma PC, y los dos programan.** Cada uno tiene su pestaña (🟦 Jugador 1 y 🟥 Jugador 2) con su robot o su placa. Programan por turnos y después pulsan ▶ juntos.
- **Dos modos:**
  - 🤝 **Misiones cooperativas:** solo se ganan si los dos programas trabajan juntos.
  - ⚔️ **Duelo:** cada uno arma su programa, se pulsa ▶ y gana el mejor programa, no los dedos más rápidos.
- **Duelo entre PCs sin internet:** el programa se guarda como un **código de duelo** (un texto corto). Se copia en otra PC y ahí se enfrenta contra el programa de otro grupo. Si hay internet, también puede ir al ranking del curso.
- **Si no hay pareja:** el jugador 2 puede ser un **robot de práctica** con un programa ya hecho.
- **Lo mismo que Robo Misiones:**
  - estilo de cuaderno y acuarela;
  - el mismo editor de bloques, con deshacer;
  - una isla o mundo por concepto, y las misiones no se ganan sin el concepto;
  - estrella de programador;
  - Aprende con ejemplos de la vida, ejercicios de fácil a extremo y test;
  - nota del grupo, panel del profe y versión profe privada.
- **Funciona sin internet**, en un solo archivo HTML.

---

## 9.º · Cocina Bot 🍲

Una cocina vista desde arriba. Dos robots cocineros preparan **platos ecuatorianos** según los pedidos: bolón, encebollado, humitas, jugo de naranjilla y locro.

**El ciclo:** llega un pedido → ir a cada estación (refri, tabla, cocina, licuadora y caja) → preparar → entregar en la ventanilla → cobrar.

**Por qué es de 2:** las estaciones están repartidas. Un robot corta y el otro cocina, y se avisan con mensajes («masa lista»). Si los dos van al mismo lugar, chocan y pierden tiempo.

| Mundo | Concepto | Qué pasa en la cocina |
|---|---|---|
| 1 Entrenamiento | eventos y teclado (J1: WASD, J2: flechas) | aprender a mover, coger y soltar, en pareja |
| 2 El mapa de la cocina | **coordenadas** (ir a x, y) | cada estación tiene su x e y; el robot va solo |
| 3 Pedidos grandes | **bucles anidados** | «3 bolones con 4 pasos cada uno»: repetir dentro de repetir |
| 4 La despensa | **variables y monitor** | contar plátanos y huevos; si se acaban, ir a la tienda |
| 5 La caja | **operaciones** | cobrar: precio × cantidad + propina; dar el vuelto |
| 6 Hora pico | **mensajes y lógica (y, o, no)** | pedidos que llegan al azar; repartirse el trabajo |
| 7 El jugo perfecto | **repetir hasta que** | licuar hasta que esté espeso; llenar hasta el borde |
| 8 Restaurante propio | **bloques propios con parámetros** | «preparar bolón(cantidad)»; el gran servicio final |

- ⚔️ **Duelo «Batalla de cocinas»:** pantalla partida. Cada uno programa su robot en su cocina, con los mismos pedidos. Gana quien sirve más platos en 2 minutos.
- 👑 **Jefe de cada mundo:** un cliente exigente (por ejemplo, la «Abuela crítica») con un pedido largo y poco tiempo.

---

## 10.º · Brawl Bots para 2 ⚔️

Ya existen la arena vista desde arriba, los orbes de energía, la curación, el súper y 8 misiones con 1 jugador. Lo nuevo:

1. **Duelo 1 contra 1:** cada jugador programa su bot y pelean solos. Es al mejor de 3 rondas, en arenas distintas.
2. **2 contra 2:** cada jugador programa su bot y un bot compañero, y se coordinan con **mensajes** («¡ayuda!», «ataca al de la izquierda»).
3. **Misiones cooperativas nuevas:** los dos bots contra torretas y jefes que solo caen si se coordinan (uno distrae y el otro ataca por detrás).
4. **Conceptos de 10.º:**
   - distancia y ángulo;
   - si / si no;
   - energía y curación (variables);
   - mensajes;
   - **máquina de estados** (patrullar → atacar → huir);
   - bloques propios y súper.
5. **Arreglar:** el rival «Profe» es muy fácil; se le sube la dificultad.
6. **Arte nuevo** en acuarela, al estilo del cuaderno: arenas, bots y efectos. Le mando el encargo.

| Mundo | Concepto | Ejemplo |
|---|---|---|
| 1 Entrenamiento | teclado en pareja | moverse, lanzar y esquivar |
| 2 Sensores | **distancia** | «si el rival está a menos de 6 casillas, lanzar» |
| 3 Decisiones | **si / si no** con energía | «si mi energía < 40, ir a curarme; si no, atacar» |
| 4 Equipo | **mensajes** | 2 contra 2: pedir ayuda y atacar juntos |
| 5 Estrategia | **estados** (variable «modo») | patrulla, persigue o huye según lo que ve |
| 6 Liga | **bloques propios** y súper | «esquivar(dirección)», «combo» y torneo |

---

## 3.º BGU · Misión Cóndor 🚀 (las dos placas que hablan, en un juego)

**La historia:** la nave **Cóndor** viaja por el espacio y tiene **dos placas Arduino**. Cada jugador programa una. La nave solo sobrevive si las dos se **comunican** bien.

- 🟦 **Placa Sensores (jugador 1):** lee el radar ultrasónico (distancia a asteroides, 0 a 400 cm), la temperatura del motor, el oxígeno y la luz del sol en los paneles (LDR). **Envía** lo que mide por el puerto serie.
- 🟥 **Placa Mando (jugador 2):** **recibe** los mensajes y maneja los motores (izquierda y derecha, con PWM), el escudo, la refrigeración, los paneles solares y la alarma.
- **Es un juego:**
  - la nave avanza sola por el espacio;
  - vienen asteroides, tormentas solares, recalentamiento y zonas sin sol;
  - hay vidas, puntos, combustible, planetas como niveles y un **jefe** en cada sistema (lluvia de meteoritos, agujero negro);
  - si la nave choca, se apaga y reaparece; no hay explosiones violentas.
- **Al lado de los bloques sale el código Arduino real de cada placa:** `Serial.print`, `Serial.read`, `analogRead`, `analogWrite`, `map()`, `if`, funciones. Reutiliza el motor de Ciudad Tycoon (sensores con valores reales y monitor serie).
- **Para que los dos aprendan todo:** en cada planeta se **cambian los papeles** (el de sensores pasa a mando).

| Planeta | Concepto | Qué pasa |
|---|---|---|
| 1 Despegue | LED y botón (digitalWrite / digitalRead) | encender motores y luces |
| 2 Luna | **monitor serie** y analogRead | ver los números del radar antes de usarlos |
| 3 Marte | **umbral** | «si la distancia < 100 cm → escudo» |
| 4 Cinturón de asteroides | **comunicación serie** (enviar y recibir) | la placa A avisa «A:80» y la B esquiva |
| 5 Júpiter | **map() y PWM** | velocidad del motor según la distancia |
| 6 Tormenta solar | **histéresis** | refrigeración sin prender y apagar a cada rato |
| 7 Saturno | **protocolo propio** (letra + número) | varios datos por el mismo cable: T:45, O:80 |
| 8 Regreso a la Tierra | **funciones y estados** | aterrizaje automático: crucero → aproximación → aterrizaje |

- ⚔️ **Duelo «Carrera de naves»:** las dos parejas de una misma PC hacen el mismo recorrido por turnos. El código de duelo permite comparar con otras PCs. Gana la nave que llega más lejos con menos daño.

---

## Orden de trabajo (propuesta)

1. **Base común para 2 jugadores:** pestañas J1/J2, modo duelo, código de duelo y robot de práctica. Sirve para los tres juegos.
2. **Brawl Bots para 2**, porque ya está hecho en un 70 %. Así se prueba rápido la base de 2 jugadores.
3. **Cocina Bot**, completo.
4. **Misión Cóndor**, completo.
5. **Arte:** un encargo por juego. Usted lo dibuja con IA, como en Robo Misiones.

Cada juego tiene su archivo y su portada, y el profe elige cuál ve cada curso (como el código de curso).
