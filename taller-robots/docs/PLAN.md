# Taller de Robots 3D (2.º BGU) · plan

**Qué es.** El estudiante arma un robot en 3D con las piezas de su kit de Arduino, lo programa con bloques y compite. Archivo aparte
(no va dentro de «Aprende a programar»). Decidido por el profesor el 22-dic-2026: 2.º BGU, chasis listos con puntos donde encajan las
piezas, conexiones y código para armarlo de verdad, archivo aparte con las mismas cuentas de grupo.

**Rumbo desde el 27-dic-2026: los sensores.** El profesor pidió dejar de centrarse en el controlador y los motores. Lo que se aprende es para qué sirve cada sensor, cómo
funciona y cuándo usarlo. Idea final: él pone un reto («el tuyo tiene que salir de un laberinto y seguir una línea») y cada grupo decide qué sensores lleva su robot, por ejemplo
8 infrarrojos arriba y 2 abajo. Lo que diga distinto más abajo (cables guiados, 12 misiones, 7 lecciones) es de antes; vale la parte 7.

**Regla principal del profesor: que haya diferencias.** Armado y código distintos tienen que dar resultados distintos y visibles.

## De dónde salen las diferencias

| | Qué cambia el estudiante | Qué provoca |
|---|---|---|
| Armado | Chasis: compacto, largo, ancho, redondo, flecha, 4 × 4 | Peso, agarre, facilidad para girar, fuerza |
| | Ruedas: chicas, finas, medianas, anchas, grandes | Velocidad contra arranque, agarre y paso por la tierra |
| | Motores: fuertes 1:120, medios 1:90, rápidos 1:48 | Fuerza contra velocidad |
| | Batería: 9 V, 4 AA, 2 de litio | Peso contra fuerza y velocidad |
| | Apoyo de adelante: patín, bola, giratoria | Roce en las rectas contra giro en las curvas |
| | Estilo: 7 caras, 6 de encima, 3 materiales, 2 colores | No cuesta puntos, pero pesa |
| | Adelante: pala (10), parachoques (5), montacargas (15), pinza (10) | En carrera solo pesa; en sumo cada una hace algo distinto |
| | Sensores IR: cuántos, separación y distancia a las ruedas | Qué tan pronto y qué tan fino reacciona |
| | Sensor de distancia HC-SR04 (10 puntos) | Encontrar al rival en el sumo |
| Código | Lógica (zigzag, dos sensores, con memoria…) | Si recupera la línea o se sale |
| | Velocidad en recta y en curva (PWM) | Riesgo contra seguridad |
| | Tipo de giro (suave, cerrado, en su sitio) | Curvas abiertas o esquinas |

- **Presupuesto de 100 puntos:** no alcanza para lo mejor de todo; hay que elegir.
- **Cuatro pistas:** óvalo, serpiente, esquinas y campo (con tramos de tierra que frenan y resbalan). Ningún robot de ejemplo gana en todas. Un torneo suma varias pistas, así hay más de una estrategia.
- **Justicia:** simulación de paso fijo y sin azar. El mismo robot hace el mismo tiempo en cualquier PC.
- **Se comprueba solo:** `tests/probar_taller.js` falla si una pieza deja de servir o si un solo robot gana todo.

## Partes

1. **Prueba técnica (hecha).** Armar, correr contra cuatro robots de ejemplo en cuatro pistas, código Arduino, informe de cuadros por segundo de la PC.
   El programa se elige de una lista y se ajusta.
2. **Programar y conectar (hecha, 25-dic-2026).** El profesor eligió: misiones hechas desde cero, conexiones guiadas al inicio y libres después, y para competir
   se exigen conexiones correctas y programa propio (un ejemplo sin cambios no vale). Hay editor de bloques, tablero de conexiones (Arduino, protoboard, controlador
   tipo L298N, motores, sensores y batería) que se comporta como los cables puestos, prueba con sensores en vivo y 8 misiones: enciende, mueve las ruedas,
   gira y detente, el robot ve, sigue la línea, no la pierdas, el robot dañado y primera carrera.
   Todo es virtual (decisión del profesor, 25-dic-2026), así que se elige entre cuatro controladores, cada uno con su costo, su efecto en la carrera y su conexión:
   L298N (5 puntos, el mejor con cuatro motores), L293D (0, débil), DRV8833 (10, liviano y rápido) y TB6612 (15, el más rápido y el de más cables).
   Los pines extra (`extra` en `PIEZAS.controlador`) van a 5V; al sumar los controladores, cada chasis bajó 5 puntos para que el presupuesto siga en 100.
3. **Exportar robots y sumo (hecha, 26-dic-2026).** El profesor eligió: sin internet (archivo o código para copiar y pegar), el otro grupo ve las piezas pero no el
   programa, y en el sumo el robot se maneja solo.
   - **Compartir** (`26-compartir.js`, `61-sumo.js`): código `TR1.….suma` con piezas, cables y los dos programas. Lleva el nombre del robot, nunca el del estudiante. El
     programa va mezclado para que no se lea al abrir el archivo; alguien experto podría sacarlo, no es un candado. Lo que llega pasa por `limpiarRobot` y por
     `porQueNo`: si se pasa del presupuesto, está mal conectado o usa un ejemplo sin cambios, no compite. Se guardan hasta 12 y corren hasta 6 a la vez.
   - **Cada robot lleva dos programas**, carrera y sumo, con las mismas piezas y cables: así la elección de piezas obliga a decidir para qué se arma.
   - **Sumo** (`42-sumo.js`): tablero de 108 cm, gana quien saca al otro en 2 rondas; máximo 5. Se repite la ronda, desde otro lugar, si pasa 1 minuto, si llevan
     10 s enganchados o si nadie se mueve 5 s. Cuentan peso, agarre, fuerza y por dónde se golpea. La rueda que patina también se desliza de lado.
   - **Piezas de adelante:** la pala quita 28 % de apoyo al rival; el montacargas 50 %, pero solo centrado y después de un momento; el parachoques protege de la pala; la
     pinza sujeta 1,6 s y no deja girar.
   - **Rivales** de fácil a difícil: Tortuga (gana a cerca de la mitad de robots hechos al azar), Avispa (3 de 4), Cangrejo (9 de 10) y Toro (casi todos). Todos se vencen con un robot legal.
   - **Misiones 9 a 12:** no te salgas, encuentra al rival, empújalo afuera, tu primer combate.
4. **Los demás robots:** explorador (IR), buscador de luz (LDR), agricultor (humedad de suelo), rescatista (termistor, DHT11), todoterreno (inclinación, agua), obediente (sonido).
5. **Torneo del curso (hecho, 26-dic-2026).** El profesor abre en una PC todos los archivos de robots a la vez (hasta 24) y el juego arma los partidos y la tabla.
   - **Reglas** (`44-torneo.js`): se elige carreras y sumo, solo carreras o solo sumo. Todos corren las cuatro pistas en tandas de hasta 6. Con esos puntos se reparten los grupos
     de sumo en serpiente, para que los mejores no se crucen al inicio (si solo hay sumo, por sorteo). Menos de 6 robots: un grupo y final; de 6 a 11: dos grupos y semifinales; desde 12:
     cuatro grupos y cuartos. Si una eliminatoria queda empatada pasa el mejor de los grupos; las igualdades se rompen con rondas y después con el robot más liviano.
   - **Puntos:** carreras 10, 8, 6, 5, 4, 3, 2, 1 por pista; sumo 40, 32, 26, 22 y 15 por cuartos. Las dos partes valen hasta 40.
   - **Ver o resolver** (`63-torneo.js`): cada partido se ve en 3D (×1, ×2, ×4) o se resuelve al instante, y da lo mismo. La tabla muestra las piezas de cada robot, hay un premio por pista
     y se guarda para Excel. El torneo queda en esa PC (`tallerTorneo_v1`) y no toca el robot propio.
6. **Aprende y notas (hecha, 27-dic-2026).** Siete lecciones: Circuito, Movimiento, Sensor IR, Variables, Fallas, Distancia y Estrategia.
   - **Cada lección** (`56-lecciones.js`, `65-aprende.js`): la idea con ejemplos de la vida y del robot, un simulador, 4 ejercicios (fácil, medio, difícil, extremo),
     un test de 5 preguntas y las misiones que usan lo mismo. Los ejercicios se hacen con un robot de clase: el propio no cambia. Varios se prueban en dos o tres casos, para que
     no se ganen con tiempos fijos.
   - **Nota sobre 10**, igual que en Code Island: respuestas correctas al primer intento más ejercicios ganados, entre 9. Los reintentos no cambian la nota del test.
   - **Cuentas** (`66-cuentas.js`): el mismo usuario y el mismo grupo de Code Island, y el mismo servidor, sin cambiarlo. El avance va en `estado.taller`. Las misiones y las notas
     salen en el panel del profesor y en «Descargar notas (Excel)», solo si algún grupo del curso usa el Taller. Sin entrar, todo queda en la PC y no se usa internet.
   - **Dos juegos, una cuenta:** Code Island devuelve `estado.taller` sin tocarlo y deja su resumen en `estado.resRobo`; el Taller lo vuelve a subir. Si el grupo jugó antes de que
     existiera ese campo, el Taller lo calcula con `06-robo.js`. Si cambian las misiones o las lecciones de Code Island: `node tests/tabla_robo.js escribe` y `python build.py`.
   - Si se cambia el `id` o el `corto` de una lección, hay que cambiarlo también en `LECS_TALLER` (`../aprende-a-programar/src/js/17-panel.js`); `probar_cuentas.js` avisa.
7. **Sensores, laberintos y navegación (27-dic-2026).**
   - **Sensores:** hasta 8 infrarrojos arriba (2 puntos cada uno, uno cada 45°, con alcance de 5 a 25 cm), de 0 a 3 abajo y el ultrasónico. Arriba y abajo valen la misma regla: si la luz
     regresa, el pin da BAJA. El infrarrojo no ve paredes negras; el ultrasónico sí.
   - **Conectar el robot propio** es un cable por sensor hacia una placa de sensores (`ench` en el robot: sensor → pin); motores, controlador y batería ya vienen conectados. El tablero completo queda
     en las lecciones «Energía y órdenes» y «Encontrar la falla». Un robot guardado antes conserva los pines de sus sensores (`enchDeCables`) y los códigos `TR1` anteriores se abren igual.
   - **Tres programas por robot:** línea (`prog`), laberinto (`lab`) y sumo (`sumo`).
   - **Laberintos** (`30-pistas.js`): se arman con un número y siempre salen iguales (`lab:27`; `lin:27` es con línea al final), así el profesor dicta uno para todo el curso. Todas las paredes están unidas:
     seguir una pared siempre saca. Dos robots de ejemplo, Topo (infrarrojos a la derecha) y Murciélago (ultrasónico adelante e infrarrojos a la izquierda).
   - **15 retos** en tres filas del mapa: abajo (gira y detente, el robot ve, sigue la línea, no la pierdas, el robot confundido), arriba (frena antes de chocar, dobla en el pasillo, sal del laberinto,
     la pared invisible, laberinto y línea) y competir (carrera, borde, buscar, empujar, combate). La fila de competir se abre al terminar «Sigue la línea».
   - **9 lecciones:** se suman «Ver paredes» (`tr_pared`) y «Escoger el sensor» (`tr_elegir`); circuitos y fallas pasan al final. Las notas anteriores se conservan.
   - **Navegación como Code Island** (`67-mapa.js`): inicio, mapa de retos y un solo botón «← …» arriba a la izquierda que dice a dónde lleva (la flecha «atrás» del navegador hace lo mismo). Pestañas: Retos,
     Mi robot, Competir y Aprende. Dentro de un reto solo se ven sus pasos: Diseñar → Conectar → Programar.
   - **Aspecto propio (29-dic-2026; el profesor pidió seguir con este estilo en todas las pantallas):** mesa de taller. Base de corte azul, hojas de plano con cinta de papel, naranja de herramienta y letra de plantilla
     en los títulos (`letra-titulos.css`, Saira Stencil One, licencia OFL). No cambian los bloques (`comun/`) ni la navegación. `robot.webp` es una captura del propio juego.
     `miniArena` dibuja la maqueta de cada reto con los datos de la simulación: cerrado es un plano de líneas, abierto toma color.
   - **Contador de cuadros:** el estudiante no lo ve. El profesor lo abre con `#pc` al final de la dirección, en Mi robot, Programar o Competir.

## Aspecto (pedido del 25-dic-2026)

- Referencia: el «Catálogo de 25 robots» del profesor (MDF cortado a láser, dos pisos, caras de colores). El catálogo no se modificó.
- `45-corte.js` corta placas con huecos y junta todo lo de un mismo color, para que cinco robots corran con pocas llamadas de dibujo.
- **Armado / Desarmado** separa las piezas para ver qué lleva el robot. No es todavía un plano de corte.
- Los ojos que se prenden con los sensores existen solo en la pantalla; en el robot real lo hacen los LED del módulo.
- Motores, ruedas, controlador, batería y chasis **no vienen en el kit**: se compran o se cortan aparte.

## Más robots (30-dic-2026)

Pedido del profesor: más tipos de robot, ya armados o armados por partes para entender qué hace cada una, y que compitan sobre todo en la programación. Está en Competir → Más robots.

- Grúa y volqueta (llevar latas, separar basura, bodega), bombero (apagar fuegos) y todoterreno (cuestas y marchas). Todos tienen ruedas y siguen la línea: el profesor descartó el robot insecto. Cada uno trae un mecanismo y un sensor que lo hacen necesario.
- **Niveles** (pedido del 30-dic: que programen desde el movimiento hasta los actuadores, con piezas del kit, y que suba de a poco). El nivel 1 son las cinco pruebas con órdenes listas. En los niveles 2 a 6 no hay ninguna orden hecha: ruedas con inercia, sensores leídos por su pin, servos por ángulo, paso a paso por pasos, bomba, zumbador, LED RGB y LCD. 2 La ronda y 3 Reparto a domicilio (Repartidor) · 4 Clasifica por color (Brazo) · 5 El huerto (Jardinero) · 6 Cajas cambiadas (Brazo).
- Bloques nuevos en esos niveles: «repetir hasta que», condiciones con «y» u «o», y «Mis bloques» (hasta 10; en Arduino son funciones). «Ver código» da el programa completo con sus conexiones. Los motores usan 5, 6, 3 y 11 porque la librería Servo deja sin PWM a 9 y 10.
- El color se reconoce con el LED RGB y la fotorresistencia del kit, sin sensor de color. La prueba superada queda marcada en esa PC.
- `47-obreros.js` simulación, bloques, pruebas y rivales de los niveles 2 a 6 · `52-obreros3d.js` dibujo · `69-obreros.js` editor y sensores en vivo.
- **Niveles 7 a 12, robots de concurso** (`48-atletas.js` simulación y rivales · `53-atletas3d.js` dibujo). El profesor pidió al menos seis más, sacados de competencias reales: 7 Cazaglobos (batalla de globos) · 8 Futbolista (fútbol de robots) · 9 Velocista (seguidor de velocidad con turbina) · 10 Auto autónomo (WRO Futuros Ingenieros) · 11 Rescatista (RoboCupJunior Rescue Line) · 12 Equilibrista (balancín). De esos concursos se tomó la idea: las medidas y los puntos son del Taller. El trepador quedó fuera porque corre sobre una pared.
- **Niveles 13 a 16, robots inventados** (`49-inventados.js` simulación y rivales · `54-inventados3d.js` dibujo). El profesor dijo que los demás se parecían y eran muy comunes: quiere robots que hagan varias cosas (ir, distinguir color, levantar, llevar), no necesariamente con llantas, y que solo se programan, no se construyen. 13 Garza (camina en dos patas; huevos a nidos de distinta altura) · 14 Pulpo colgante (puente grúa; torre de colores) · 15 Submarino (flota con tanque de agua; cápsulas a barcos) · 16 Koala (trepa; cosecha a cestas). Cada motor tiene su bloque (`motor`, letra M al compartir).
- Los seis de concurso tienen carrocería propia (`carroceriaA` en 53): caballero, disco, bólido, auto con cabina, ambulancia con orugas y balancín.
- **Cuentas** (`calc`, letra C al compartir): «poner x en A + − × ÷ B» con variables y sensores. Son enteros de Arduino: 7 ÷ 2 da 3. Los ángulos y desvíos son positivos hacia la izquierda.
- Cámara, giroscopio, contador de vueltas, regleta, anillo infrarrojo y turbina no vienen en el kit; los ultrasónicos y los servos sí. El código que se ve usa HuskyLens y MPU6050; no se ha compilado ni probado en una placa.
- **Mapa de niveles** (`70-niveles.js`): «Más robots» abre un tapete como el de Retos, con las veinte pruebas y su ficha (Programar, Competir, Armar). Ninguna está cerrada: el profesor decide por dónde empieza.
- **Armar** pone o quita partes: cada una se mueve, dice qué hace, qué bloques la usan y qué pasa si falta. En la simulación una parte que falta de verdad no funciona.
- **Estilo**: nombre, número, colores, cara, lo de encima, dibujo, aros y luz. No da ventaja. Se guarda con la cuenta (`av.prog.c_estilo`) y viaja en el código TC1.
- **Tabla del curso**: junta los programas recibidos (hasta 30), corre a cada uno en tres sorteos y suma; de una prueba o de todas. «Ver la final» enfrenta a los dos primeros.
- El sorteo se fija con un número: el profesor dicta uno y todas las PC tienen la misma mesa. Gana quien tiene más puntos y, si empatan, quien tarda menos.
- Los programas van en `av.prog["c_…"]` (se guardan en la cuenta); las partes puestas, los mejores resultados y los rivales recibidos, solo en esa PC (`…_carga`).
- `46-carga.js` simulación, bloques y rivales · `51-carga3d.js` dibujo · `68-carga.js` pantallas. Los rivales del Taller son programas de verdad y sirven de prueba.

## Robot libre (30-dic-2026)

Pedido del profesor: robots de armado libre con partes intercambiables. Primero se practica cada cosa por separado y después él pone un problema: los estudiantes deciden qué partes necesita, las ponen y programan. Los robots armados con piezas del laboratorio quedan para mucho después. Está en el inicio y en Competir → Robot libre.

- **Partes:** chasis (seis formas y tres tamaños: caben 3, 5 o 7 sensores) · llantas lisas, todoterreno, orugas, mecanum o patas · motores rápidos, normales o con reducción · pinza, garra grande, pinza con elevador, ventosa, electroimán o rodillo · infrarrojos abajo, ultrasónico adelante, ultrasónicos a los lados, color, cámara de formas, giroscopio y contador de vueltas. Cada parte dice qué hace y qué tiene de malo. El peso baja la velocidad, y una parte que falta de verdad no funciona.
- **Cada prueba guarda su propio robot** junto con su programa (`prog.arm`). Un problema empieza con el chasis vacío; se puede traer un robot ya armado y los bloques de otra prueba.
- **Tramos:** línea L, laberinto M, carrera R, obstáculos O, terreno P, cajas T, color C, forma F y repisa E. Nueve prácticas de un tramo y seis problemas con historia.
- **Problema del profesor:** junta hasta tres tramos y sale un código como `MLC-17` (letras y número de sorteo). Con ese código a todos les sale la misma pista. Las cajas pesadas no se juntan con ordenar por forma ni con la repisa, porque ninguna mano sirve para las dos. Se guardan los últimos 12.
- Los rivales Hormiga y Cóndor se generan para cualquier combinación (`rivalL`). Cóndor también comprueba que cada problema se puede resolver.
- El código Arduino es para un Mega, porque un Uno no alcanza para todos los sensores. No se ha compilado ni probado en una placa.
- `57-libre.js` partes, pistas, simulación y rivales · `58-libre3d.js` dibujo · `71-libre.js` pantallas. Compartir (TC1), la tabla del curso y el estilo son los de «Más robots».

## Motor del Banco

- El profesor entregó `solo-arduino.html`. `tools/sacar_motor.py` saca de ahí `motor.js`, `codigo.js`, `componentes.js`, `mundo3d.js` y la letra a `motor/`.
- **`motor/` y `dist/` sí se suben:** el profesor dio permiso el 25-dic-2026. El archivo `solo-arduino.html` completo no se sube.
- Está en la portada de la página (`index.html` de la raíz). Enlaces cortos: `/segundo` y `/taller`. `#torneo` al final de la dirección abre directo el torneo; «←» vuelve a la portada y solo sale en la página publicada.
- El intérprete de bloques se convierte de `async` a generadores para que el tiempo lo mande la simulación.
- Las misiones se hicieron desde cero: el profesor decidió no pasar su Banco completo.

## Archivos y pruebas

`src/js/05-servidor.js` (servidor de cada colegio, lo pone build.py) · `06-robo.js` (generado) · `10-piezas.js` (piezas, presupuesto, ficha) · `20-programas.js` (programas y Arduino simulado) · `22-bloques.js` (bloque de ruedas y limpieza del programa) · `25-circuito.js` (cables y revisión) · `26-compartir.js` (código del robot y reglas para competir) · `30-pistas.js` · `40-fisica.js` · `42-sumo.js` (sumo y rivales) · `44-torneo.js` (reglas y tablas del torneo) · `45-corte.js` (placas) · `50-robot3d.js` (dibujo) · `55-misiones.js` · `56-lecciones.js` (lecciones, ejercicios y nota) · `60-app.js` (pantallas, robot y misiones) · `61-sumo.js` (pantallas de sumo y de compartir) · `62-conectar.js` (tablero) · `63-torneo.js` (pantallas del torneo) · `64-editor.js` (editor y sensores en vivo) · `65-aprende.js` (pantallas y simuladores de Aprende) · `66-cuentas.js` (cuentas y sincronización) · `99-inicio.js`.

    python -I tools/sacar_motor.py <solo-arduino.html>
    python build.py                      → dist/taller-robots.html
    node tests/probar_taller.js          simulación
    node tests/probar_piezas.js          dibujo de todas las piezas
    node tests/probar_misiones.js        conexiones, retos de sensores y laberintos con su solución
    node tests/probar_sumo.js            sumo, sensor de distancia, retos de sumo y robots compartidos
    node tests/probar_carga.js           «Más robots»: las dieciséis pruebas, qué pasa sin cada parte y el código TC1
    node tests/probar_libre.js [1, 2 o 3]   robot libre: que todo se pueda resolver, partes, códigos y dibujo (sin número, todo)
    node tests/probar_torneo.js          torneos de 2 a 24 robots, puntos, datos dañados y tabla para Excel
    node tests/probar_aprende.js         los 36 ejercicios con su solución, textos y nota
    node tests/probar_cuentas.js         dos PC, Code Island y el panel con las mismas cuentas (servidor en memoria)
    node tests/tabla_robo.js             la tabla de 06-robo.js sigue al día
    node tests/probar_pantalla.js [carpeta] [misiones,editor,laberinto,piezas,carrera,sumo,carga,niveles,libre,compartir,torneo,aprende,celular,chica]   navegador (unos 3 minutos; se puede correr por partes)
    node tests/barrido.js 600 ovalo      robots al azar en una pista, para equilibrar piezas (cerca de 1 minuto)

**`tests/soluciones.js` y `tests/soluciones-aprende.js` son privados:** tienen las respuestas de las misiones y de los ejercicios y no se suben (están en `.gitignore`). Los guarda el profesor; sin ellos, las pruebas que los usan avisan y no corren.

El modelo es simplificado (motor de corriente continua, inercia y agarre): sirve para comparar robots, no para predecir el tiempo exacto de uno real.
