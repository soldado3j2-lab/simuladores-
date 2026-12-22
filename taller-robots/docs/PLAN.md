# Taller de Robots 3D (2.º BGU) · plan

**Qué es.** El estudiante arma un robot en 3D con las piezas de su kit de Arduino, lo programa con bloques y compite. Archivo aparte
(no va dentro de «Aprende a programar»). Decidido por el profesor el 22-dic-2026: 2.º BGU, chasis listos con puntos donde encajan las
piezas, conexiones y código para armarlo de verdad, archivo aparte con las mismas cuentas de grupo.

**Regla principal del profesor: que haya diferencias.** Armado y código distintos tienen que dar resultados distintos y visibles.

## De dónde salen las diferencias

| | Qué cambia el estudiante | Qué provoca |
|---|---|---|
| Armado | Chasis (compacto, largo, ancho) | Peso, batería, agarre, facilidad para girar |
| | Ruedas (chicas, medianas, grandes) | Velocidad contra arranque y frenada |
| | Motores (fuertes 1:120, rápidos 1:48) | Fuerza contra velocidad |
| | Sensores: cuántos, separación y distancia a las ruedas | Qué tan pronto y qué tan fino reacciona |
| Código | Lógica (zigzag, dos sensores, con memoria…) | Si recupera la línea o se sale |
| | Velocidad en recta y en curva (PWM) | Riesgo contra seguridad |
| | Tipo de giro (suave, cerrado, en su sitio) | Curvas abiertas o esquinas |

- **Presupuesto de 85 puntos:** no alcanza para lo mejor de todo; hay que elegir.
- **Pistas distintas:** ningún robot gana en todas. Un torneo suma varias pistas, así hay más de una estrategia.
- **Justicia:** simulación de paso fijo y sin azar. El mismo robot hace el mismo tiempo en cualquier PC.
- **Se comprueba solo:** `tests/probar_taller.js` falla si una pieza deja de servir o si un solo robot gana todo.

## Partes

1. **Prueba técnica (hecha).** Armar, correr contra tres robots de ejemplo en tres pistas, código Arduino, informe de cuadros por segundo de la PC.
   El programa se elige de una lista y se ajusta.
2. **Seguidor de línea completo.** Editor de bloques, conexiones en el protoboard con el motor del Banco (el robot no arranca si está mal conectado),
   sensores en vivo, misiones de aprendizaje.
3. **Exportar robots y sumo.** Archivo o código del robot, sin internet; aquí los robots sí se empujan (peso y agarre cuentan distinto).
4. **Los demás robots:** explorador (IR), buscador de luz (LDR), agricultor (humedad de suelo), rescatista (termistor, DHT11), todoterreno (inclinación, agua), obediente (sonido).
5. **Torneo del curso, lecciones de Aprende y nota.**

## Motor del Banco

- El profesor entregó `solo-arduino.html`. `tools/sacar_motor.py` saca de ahí `motor.js`, `codigo.js`, `componentes.js`, `mundo3d.js` y la letra a `motor/`.
- **`motor/` y `dist/` no se suben:** el repositorio es público y el motor es del profesor. Falta que diga si se puede publicar.
- El intérprete de bloques se convierte de `async` a generadores para que el tiempo lo mande la simulación.
- **Pendiente:** su Banco completo ya tiene «Laboratorio de robots» y «Competencia» (`carros.js`), que no vienen en ese archivo. Verlos antes de la parte 2 para no repetir trabajo.

## Archivos y pruebas

`src/js/10-piezas.js` (piezas, presupuesto, ficha) · `20-programas.js` (programas y Arduino simulado) · `30-pistas.js` · `40-fisica.js` · `50-robot3d.js` (dibujo) · `60-app.js` (pantalla).

    python -I tools/sacar_motor.py <solo-arduino.html>
    python build.py                      → dist/taller-robots.html
    node tests/probar_taller.js          simulación
    node tests/probar_pantalla.js        navegador
    node tests/barrido.js 17 ovalo       miles de robots, para equilibrar piezas

El modelo es simplificado (motor de corriente continua, inercia y agarre): sirve para comparar robots, no para predecir el tiempo exacto de uno real.
