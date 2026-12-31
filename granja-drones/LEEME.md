# Granja de drones

Juego 3D para aprender a programar con bloques, con el código Arduino al lado. Se entrega **`granja-drones.html`**: un solo
archivo que se abre con doble clic. Solo usa internet si un grupo entra con su cuenta (`../comun/cuentas.mjs`).

- `node build.mjs`: arma `granja-drones.html` y `granja-profesor.html`.
- `node prueba.cjs [carpeta] [partes]`: lo arma, recorre las unidades completas (cada ejercicio se gana con su solución y no sin el
  concepto; desde la unidad 5, tampoco por suerte) y prueba la pantalla en computadora y celular. Con una carpeta guarda capturas. Debe terminar en 0 fallos. Para ir más
  rápido se corren partes sueltas, después de `build.mjs`: `node prueba.cjs "" libre,economia`.

| Archivo | Qué hace |
|---|---|
| `motor/codigo.js`, `motor/mundo3d.js` | Copias exactas del Banco de Arduino (dic. 2026): bloques → C++ y motor 3D. No se editan aquí |
| `src/misiones.js` | Las unidades («Aprende» y ejercicios), las reglas y las listas de la tienda (precios, valores, tiempos y qué unidad las abre) |
| `src/biomas.js` | Selva, sabana y pantano: animales, robots, ejercicios, reglas y precios |
| `motor/banco.js`, `motor/maquetas.js` | Del Banco: posiciones de los orificios del protoboard y del Arduino, y cinco mundos 3D (semáforo, pista, casa, caja fuerte y lámpara). No se editan aquí |
| `src/protoboard.js`, `src/maquetas.js` | El dibujo del circuito de los talleres, y lo que hace cada maqueta 3D con la placa |
| `src/mimesa.js` | «Mi mesa»: el alumno escoge piezas y maqueta e inventa su proyecto |
| `src/paginas.js` | Las pantallas: Inicio → Lecciones → módulo → ejercicio, y el botón «←» |
| `src/feria.css` | La cara del juego: feria agrícola (surcos, yute, madera solo en letreros, mantel, sobres de semillas, escarapela). Solo materiales, colores y letra de títulos |
| `arte/feria.js`, `arte/feria.cjs` | La feria en 3D. `node arte/feria.cjs` dibuja la portada y los dos mapas en `src/img/`, y anota en `src/letreros.js` dónde va cada letrero y cada parcela (vacía, con brotes o con cosecha: `siembra*.webp`) |
| `src/img/` | Fotos de las tarjetas (400×250, WebP). `build.mjs` las mete en el HTML, junto con la portada, los mapas y la letra Caprasimo (licencia OFL, al lado) |
| `src/repasos.js` | Los 8 módulos y sus repasos |
| `src/memoria.js` | Bloques de los talleres 12 a 16: calcular, recordar, listas y relojes |
| `src/taller.js`, `src/mesa.js` | Los talleres (la placa sin dron): lecciones, y la mesa con la cinta de tiempo |
| `src/fauna.js` | Los 36 animales, los robots de tierra y los tres paisajes en 3D |
| `src/bloques.js` | Los bloques del dron y de la mascota. Su color y forma salen de `../comun/` |
| `src/granja.js` | La granja, plantas, animales, drones y mascotas en 3D (solo datos) |
| `src/juego.js`, `pagina.html`, `estilo.css`, `arranque.js` | La pantalla. `arranque.js` va al final: abre la misión donde se quedó el alumno |
| `src/ayudas.js` | Qué hace cada bloque en una frase, deshacer y rehacer, «Paso a paso» y sonidos |
| `src/placa.js` | «Mi placa»: el programa listo para un Arduino real |
| `granja-profesor.html` | El juego con todo abierto, 9999 monedas, el botón «Ver solución» (`src/profesor.js`) y su propio avance. **Privado:** git lo ignora; no se publica ni se copia en las computadoras de los alumnos |
| `soluciones.json` | Soluciones para las pruebas. **Privado:** no está en GitHub ni dentro del HTML; hay que copiarlo a mano para usar `prueba.cjs` |

El avance del alumno se guarda solo en su navegador (`granjaDrones.v2`), sin nombres. Cada unidad va en orden: «Aprende», fáciles,
medio, difícil y extremo. Se pasa con los fáciles y el medio; difícil y extremo son opcionales. «Mi granja» (modo libre) está abierta
desde el comienzo, empieza pequeña y sube un nivel con cada unidad pasada.

**Páginas que piden un cambio:** en «Aprende», `reto` dice qué hay que lograr; sin eso, «Siguiente» no se abre. Cada una necesita su solución en `soluciones.json`.
«Mi granja» empieza con el programa de `muestra`. El bloque del alumno se llama siempre «mi bloque». Los cuadros por segundo solo se ven en la versión del profesor.

**Monedas:** cada ejercicio paga una vez (10, 30, 50 u 80) y «Mi granja» paga solo lo que se supera el récord, así que repetir no da más. Pasar unidades
abre cosas en la tienda y las monedas las compran. Precios, valores y tiempos están al comienzo de `src/misiones.js`.

Para escribir código se usa la skill [Ponytail](https://github.com/DietrichGebert/ponytail): reutilizar primero, lo mínimo que funcione.

**«Mi placa»:** da el mismo programa sin `Dron.h`, para pegarlo en el Arduino IDE. Los sensores, el LED, el display y el zumbador son los de verdad. Cada
orden del dron sale por el cable USB hacia el juego y también se ve en el LED del pin 13: dos parpadeos = mueve el sensor a la siguiente planta; encendido = está
regando, sembrando, etc. Sin el juego conectado, el programa sigue solo (3 s o 1 s). Con mensajes (unidad 11) el puerto serie lo usan las dos placas y solo avisa el LED.

**«Mi kit»: la placa conectada al juego** (`src/kit.js`, `src/cable.js`). Un lugar libre donde los botones y sensores mueven el dron. Sin placa se usan los controles
de la tarjeta. Con placa hace falta Chrome o Edge en una computadora (Web Serial, 9600 baudios) y hay dos formas:

- **Rápida:** la placa lleva el *programa puente* (se sube una vez). Manda los sensores y el programa de bloques corre en el juego. También enciende los LED de verdad.
- **De verdad:** la placa lleva el programa del alumno. Manda `@orden dato`; el juego contesta `E` al empezar y `K` al terminar. Sirve en «Mi kit» y en las misiones, donde
  el dron obedece pero no se califica. No sirve con mensajes entre dos Arduinos, porque usan el mismo puerto.

Pines: 4 botón 1, 5 botón 2, 6 inclinación, 7 obstáculos, 8 LED rojo, 9 amarillo, 10 verde, 12 zumbador, A0 humedad, A1 LDR, A2 nivel, A3 potenciómetro, A5 sonido, 2 DHT11.
Los botones y la inclinación van entre el pin y GND, sin resistencia (`INPUT_PULLUP`: presionado = `LOW`).

Cómo probarlo: 1) arma un botón entre el pin 4 y GND; 2) en «Mi kit» toca «Mi placa» y copia el programa puente; 3) súbelo con el Arduino IDE y cierra el monitor serie;
4) toca «Conectar mi placa» y elige el puerto; 5) toca «Iniciar» y presiona el botón: el dron va a la planta 3. Para la otra forma, sube «Copiar el programa» y conecta.
Si no abre: el Arduino IDE tiene ocupado el puerto. Para subir otro programa, primero desconecta la placa del juego.

**«Paso a paso»** se detiene antes de cada bloque y muestra los números de cada pregunta. **Sonido:** se fabrica por código y empieza apagado.

Kit de los alumnos: humedad del suelo, nivel de agua, DHT11, LDR, termistor, obstáculos (infrarrojo), sonido, inclinación,
potenciómetro, 6 botones, LED (rojo, amarillo, verde y RGB), 2 zumbadores y display de 7 segmentos. No trae ultrasónico, servo,
bomba, relé ni motor: esos se marcan como simulados.

**Números distintos cada vez (desde la unidad 5):** al ganar, el juego corre el mismo programa 25 veces más, sin dibujarlo, con otros
números. Si falla en alguna, le dice al alumno qué falló y no lo da por ganado.

**Límites:** humedad del suelo más de 700 = seca; luz menos de 400 = oscuro; calor más de 30 °C; aire húmedo más de 70 %. Pines: A0 humedad,
A1 LDR, 2 DHT11, 8 LED, 9 ventilador (simulado), A2 sensor de nivel, 10 bomba (simulada), 13 zumbador, A3 lluvia (simulada), A4 servo del techo (simulado), 0 y 1 mensajes entre dos Arduinos, 3, 4, 5, 6, 7, 11 y 12 display de 7 segmentos de cátodo común.
Tanque: más de 600 = lleno; con más de 750 se derrama. Lluvia: más de 500. El código del DHT11 usa la librería «DHT sensor library» de Adafruit.

**«Mi bloque» (unidad 10):** la receta se guarda en `prog.fun` y en Arduino sale como la función `trabajar`. En «Mi granja» la paleta se reparte en grupos.


**Dos drones (unidad 11):** el programa del ayudante va en `prog.dos`, dentro de bloques «al recibir», y en Arduino sale como un segundo programa para
otra placa. El que envía espera la respuesta. Los cables de los pines 0 y 1 se desconectan para subir el programa. En «Mi granja» los dos trabajan a la vez.

**Talleres (1 a 3 después de la unidad 3; 4 y 5 después de la unidad 4; 6 después de la 5; 7 a 11 después de la 6; 12 a 14 después de la 9; 15 y 16 después de la 10; 17 después de la 11; 18 después de la 12):** la pantalla muestra la placa, sus LED y el zumbador en lugar de la granja. Lo que se pide es una cinta de tiempo (`una`: al iniciar; `cada`: lo que se
repite; `"rojo+la:0.5"` es LED rojo y nota la durante medio segundo). El juego la compara cada décima con lo que hizo el programa y dice el primer segundo distinto. En `TODAS` van al final
para no cambiar el número de las otras unidades en los avances guardados; el orden de verdad está en `RUTA` (`src/biomas.js`). No suben el nivel de la granja. Quien ya iba en la unidad 4 no está obligado a hacerlos.
Pines: 8, 9 y 10 LED (con 220 Ω), 12 zumbador, 4 y 5 botones a GND (`INPUT_PULLUP`: presionado es 0), A3 perilla. El brillo usa 9 y 10, que son PWM.

El circuito se dibuja en un protoboard con un Arduino UNO, como en el Banco: cada cable llega al orificio y al pin de verdad, así que se puede copiar en la mesa. Al lado, una maqueta 3D reacciona a la placa. Cada taller dice la suya con `maqueta: "casa"`, y un ejercicio puede cambiarla. La maqueta no califica: solo cuenta la cinta. Sin gráficos 3D el taller funciona igual.

Desde el taller 4, lo que entra también está escrito: `toca` (cuándo se presiona cada botón), `gira` (qué número da la perilla desde cada segundo) y `alumbra` (lo mismo para el LDR). `tabla: ["boton1", "perilla>500"]` dibuja la tabla de combinaciones, `une: ["y"]` deja solo esa palabra para unir preguntas y `noes: true` muestra el «no».

Para el taller 17, `equipo: true` dibuja dos Arduinos: el 1 lleva los botones y sensores, y el 2 los LED y el zumbador. `dos` es el programa del segundo y las letras son A, B y C. Quien envía espera la
respuesta «K» del otro, en el juego y en la placa. Una maqueta con `ancho` pide un recuadro largo.

**Moverse:** el recorrido es el de Code Island. Se abre en «Inicio» y siempre hay un «←» arriba a la izquierda que dice a dónde regresa. La dirección lleva el lugar (`#lecciones`, `#modulo-3` es el módulo 4, `#u21-0`), así sirve el
botón de atrás del celular. `#seguir` se salta la portada: lo usan las pruebas.

**Repasos:** en `src/repasos.js`, cada módulo tiene 6 preguntas. En `o`, la primera respuesta es la buena (al mostrarlas se mezclan); `c` son bloques de lectura, `p` explica y `u` es la unidad que se puede volver a ver.
La que falla vuelve al final. Se abren al pasar el módulo, no son obligatorios y pagan 20 monedas una sola vez.

Para los talleres 12 a 16: `vars: ["brillo"]` dice qué variables hay, `fijos: [255]` agrega ese número como primer dato de «calcular», `lista: { tipo: "notas", n: 4 }` define la lista (`notas`, `leds` o `numeros`), `conDato: true` permite preguntar por el dato actual, `mio: "saludar"` le pone nombre a «mi bloque» y `holgura: 0.3` no califica los primeros 0,3 segundos después de cada cambio (al presionar o al soltar un botón). Así todos los intentos se revisan igual.
Si el alumno toca un botón o la perilla mientras corre, manda su mano: el programa sigue hasta «Detener» y no se califica.

**Biomas (después de la unidad 10):** la selva se abre al pasar la unidad 10; la sabana, al pasar la selva; el pantano, al pasar la sabana. Se cambia de
lugar en «Lecciones». Enseñan coordenadas (`ir a x, y`), coordenadas con variables y una función con dos números (`explorar x, y`). El mapa va de
x 0 a 7 y de y 0 a 5; el campamento está en (0, 0). Cada bioma tiene 12 animales sueltos y su reserva libre, que se abre al terminar su «Aprende» y lleva su propio
récord. Las fotos llenan el álbum de especies. Sensores: sonido en A5 (kit) y humo en A3 (simulado); más de 500 = hay sonido o hay humo.

**Zoológico:** en `src/biomas.js`, cada animal tiene `come` y `cuida`; `COMIDAS` y `CUIDADOS` dicen qué sensor avisa y con qué número. En la reserva los sensores
marcan lo que siente el animal que está ahí. `SANO` son los turnos que dura un cuidado y `PAGA` las monedas de cada visitante. Los letreros son HTML encima del 3D
(`letreros()` en `src/juego.js`); si la vista está lejos o es un celular, solo se ven los dibujos y la barra.

**Animales delgados:** el motor dibuja redondas las esferas y los cilindros. `build.mjs` le agrega la opción `oval`, que usan solo los animales y robots de los biomas.

**Diploma:** sale en «Inicio» al pasar las 12. El nombre se escribe ahí mismo y no se guarda.
