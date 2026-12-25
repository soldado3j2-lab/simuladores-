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
| | Estilo: 7 caras, 6 de encima, 5 de adelante, 3 materiales, 2 colores | No cuesta puntos, pero pesa |
| | Sensores: cuántos, separación y distancia a las ruedas | Qué tan pronto y qué tan fino reacciona |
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
3. **Exportar robots y sumo.** Archivo o código del robot, sin internet; aquí los robots sí se empujan (peso y agarre cuentan distinto). La pala, el montacargas y la pinza hoy solo se ven y pesan: su uso llega aquí.
4. **Los demás robots:** explorador (IR), buscador de luz (LDR), agricultor (humedad de suelo), rescatista (termistor, DHT11), todoterreno (inclinación, agua), obediente (sonido).
5. **Torneo del curso, lecciones de Aprende y nota.**

## Aspecto (pedido del 25-dic-2026)

- Referencia: el «Catálogo de 25 robots» del profesor (MDF cortado a láser, dos pisos, caras de colores). El catálogo no se modificó.
- `45-corte.js` corta placas con huecos y junta todo lo de un mismo color, para que cinco robots corran con pocas llamadas de dibujo.
- **Armado / Desarmado** separa las piezas para ver qué lleva el robot. No es todavía un plano de corte.
- Los ojos que se prenden con los sensores existen solo en la pantalla; en el robot real lo hacen los LED del módulo.
- Motores, ruedas, controlador, batería y chasis **no vienen en el kit**: se compran o se cortan aparte.

## Motor del Banco

- El profesor entregó `solo-arduino.html`. `tools/sacar_motor.py` saca de ahí `motor.js`, `codigo.js`, `componentes.js`, `mundo3d.js` y la letra a `motor/`.
- **`motor/` y `dist/` sí se suben:** el profesor dio permiso el 25-dic-2026. El archivo `solo-arduino.html` completo no se sube.
- Enlace corto: `/taller/`, que abre `dist/taller-robots.html`. No está en la portada mientras sea prueba técnica.
- El intérprete de bloques se convierte de `async` a generadores para que el tiempo lo mande la simulación.
- Las misiones se hicieron desde cero: el profesor decidió no pasar su Banco completo.

## Archivos y pruebas

`src/js/10-piezas.js` (piezas, presupuesto, ficha) · `20-programas.js` (programas y Arduino simulado) · `22-bloques.js` (bloque de ruedas y limpieza del programa) · `25-circuito.js` (cables y revisión) · `30-pistas.js` · `40-fisica.js` · `45-corte.js` (placas) · `50-robot3d.js` (dibujo) · `55-misiones.js` · `60-app.js` (pantallas, robot y misiones) · `62-conectar.js` (tablero) · `64-editor.js` (editor y sensores en vivo) · `99-inicio.js`.

    python -I tools/sacar_motor.py <solo-arduino.html>
    python build.py                      → dist/taller-robots.html
    node tests/probar_taller.js          simulación
    node tests/probar_piezas.js          dibujo de todas las piezas
    node tests/probar_misiones.js        conexiones y las 8 misiones con su solución
    node tests/probar_pantalla.js [carpeta] [misiones,editor,piezas,carrera,celular,chica]   navegador (unos 2 minutos; se puede correr por partes)
    node tests/barrido.js 600 ovalo      robots al azar en una pista, para equilibrar piezas (cerca de 1 minuto)

El modelo es simplificado (motor de corriente continua, inercia y agarre): sirve para comparar robots, no para predecir el tiempo exacto de uno real.
