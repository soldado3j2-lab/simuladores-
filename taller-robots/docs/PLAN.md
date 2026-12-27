# Taller de Robots 3D (2.º BGU) · plan

**Qué es.** El estudiante arma un robot en 3D con las piezas de su kit de Arduino, lo programa con bloques y compite. Archivo aparte
(no va dentro de «Aprende a programar»). Decidido por el profesor el 22-dic-2026: 2.º BGU, chasis listos con puntos donde encajan las
piezas, conexiones y código para armarlo de verdad, archivo aparte con las mismas cuentas de grupo.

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
6. **Lecciones de Aprende y nota.**

## Aspecto (pedido del 25-dic-2026)

- Referencia: el «Catálogo de 25 robots» del profesor (MDF cortado a láser, dos pisos, caras de colores). El catálogo no se modificó.
- `45-corte.js` corta placas con huecos y junta todo lo de un mismo color, para que cinco robots corran con pocas llamadas de dibujo.
- **Armado / Desarmado** separa las piezas para ver qué lleva el robot. No es todavía un plano de corte.
- Los ojos que se prenden con los sensores existen solo en la pantalla; en el robot real lo hacen los LED del módulo.
- Motores, ruedas, controlador, batería y chasis **no vienen en el kit**: se compran o se cortan aparte.

## Motor del Banco

- El profesor entregó `solo-arduino.html`. `tools/sacar_motor.py` saca de ahí `motor.js`, `codigo.js`, `componentes.js`, `mundo3d.js` y la letra a `motor/`.
- **`motor/` y `dist/` sí se suben:** el profesor dio permiso el 25-dic-2026. El archivo `solo-arduino.html` completo no se sube.
- Está en la portada de la página (`index.html` de la raíz). Enlaces cortos: `/segundo` y `/taller`. `#torneo` al final de la dirección abre directo el torneo; «←» vuelve a la portada y solo sale en la página publicada.
- El intérprete de bloques se convierte de `async` a generadores para que el tiempo lo mande la simulación.
- Las misiones se hicieron desde cero: el profesor decidió no pasar su Banco completo.

## Archivos y pruebas

`src/js/10-piezas.js` (piezas, presupuesto, ficha) · `20-programas.js` (programas y Arduino simulado) · `22-bloques.js` (bloque de ruedas y limpieza del programa) · `25-circuito.js` (cables y revisión) · `26-compartir.js` (código del robot y reglas para competir) · `30-pistas.js` · `40-fisica.js` · `42-sumo.js` (sumo y rivales) · `44-torneo.js` (reglas y tablas del torneo) · `45-corte.js` (placas) · `50-robot3d.js` (dibujo) · `55-misiones.js` · `60-app.js` (pantallas, robot y misiones) · `61-sumo.js` (pantallas de sumo y de compartir) · `62-conectar.js` (tablero) · `63-torneo.js` (pantallas del torneo) · `64-editor.js` (editor y sensores en vivo) · `99-inicio.js`.

    python -I tools/sacar_motor.py <solo-arduino.html>
    python build.py                      → dist/taller-robots.html
    node tests/probar_taller.js          simulación
    node tests/probar_piezas.js          dibujo de todas las piezas
    node tests/probar_misiones.js        conexiones y las 8 primeras misiones con su solución
    node tests/probar_sumo.js            sumo, sensor de distancia, misiones 9 a 12 y robots compartidos
    node tests/probar_torneo.js          torneos de 2 a 24 robots, puntos, datos dañados y tabla para Excel
    node tests/probar_pantalla.js [carpeta] [misiones,editor,piezas,carrera,sumo,compartir,torneo,celular,chica]   navegador (unos 2 minutos; se puede correr por partes)
    node tests/barrido.js 600 ovalo      robots al azar en una pista, para equilibrar piezas (cerca de 1 minuto)

**`tests/soluciones.js` es privado:** tiene las respuestas de las misiones y no se sube (está en `.gitignore`). Lo guarda el profesor; sin él, las pruebas de misiones, sumo y pantalla avisan y no corren.

El modelo es simplificado (motor de corriente continua, inercia y agarre): sirve para comparar robots, no para predecir el tiempo exacto de uno real.
