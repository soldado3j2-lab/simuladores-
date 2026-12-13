# Plan del proyecto

Documento original del plan (en claude.ai): https://claude.ai/artifact/RhkFvrPwbaDnHpdS77AwaW

## Decisiones del profesor

| Tema | Decisión |
|---|---|
| Distribución | Una sola app con menú por curso; HTML que funciona sin internet y se publica en GitHub Pages |
| Prioridad | Primero, cada curso tiene un **videojuego para programar**. Los simuladores Pro (robots móviles, industriales y domótica) son extras para después |
| Inspiración | Juegos más jugados a esa edad (investigación de diciembre 2026: Roblox, Minecraft, Brawl Stars, Free Fire, EA FC, Grow a Garden, Brookhaven…). Se copian las mecánicas que enganchan, nunca personajes ni marcas |
| Estilo visual | Propio de la app: limpio y moderno, gráficos hechos con código |
| Bloques | Estilo Scratch en todos los juegos. En los simuladores extra, los bloques de electrónica pueden tener nombres y colores parecidos a los de Tinkercad |
| Kits reales | Kits personales de los alumnos (Arduino tipo Hosyond R3); en los simuladores, placa genérica |
| Mundo 1 de cada juego | El código se borra en cada misión para que los alumnos vuelvan a programar el movimiento |
| Mundos avanzados | El robot conserva su programa («Mi robot») |
| Ataques | Orbes de energía, sin armas ni sangre |
| Batallas | Contra la IA del profesor. Al profesor le interesa también un modo en línea |

## Juegos por curso

| Curso | Juego | Inspirado en | Qué programa el alumno | Partes de la ruta | Estado |
|---|---|---|---|---|---|
| 8.º EGB | Robo Misiones | Mario, Geometry Dash, Stumble Guys | Los controles de un robot de plataformas | 1 y 2 | ✅ |
| 9.º EGB | Huerto Bot | Grow a Garden, granjas de Minecraft | Un dron granjero automático | 3 y 4 | ✅ |
| 10.º EGB | Brawl Bots | Brawl Stars | La IA de un robot y de su equipo en una arena | 4 a 6 | ✅ |
| 1.º BGU | Fútbol Bots | EA FC, Rocket League, RoboCup Junior | Robots futbolistas 2 contra 2 | 6 y 7 | ✅ |
| 2.º BGU | **Robo Royale** | Free Fire, Fortnite | Un robot explorador en una isla que se cierra: energía, inventario, escudos, tormenta. Sin violencia: los robots se "congelan" | 7 | **siguiente** |
| 3.º BGU | **Ciudad Tycoon** | Brookhaven RP, Steal a Brainrot, Los Sims | Una ciudad que crece: cada casa o negocio que se automatiza (luces, seguridad, clima, ventas) da dinero | 7 y 8 | ✅ | |

### Ideas de misiones para los pendientes

**Ciudad Tycoon (3.º BGU)** es el puente a la domótica, que es el tema de clase de 3.º. ✅ Construido con estas ideas; el detalle está en `docs/JUEGOS.md`. Decisiones del profesor: vista de la ciudad desde arriba con el alumno programando la central, día acelerado con valores reales de Arduino, código Arduino (C++) junto a los bloques y modo libre «ciudad completa un día entero» con meta de dinero y récord.
- Luces que se encienden de noche: sensor de luz con umbral y monitor del valor.
- Tienda que cobra sola.
- Alarma de la casa: sensor magnético, estados armada y desarmada.
- Ventilador según la temperatura, con histéresis entre 24 °C y 27 °C.
- Escenas como «modo noche» o «modo vacaciones», usando funciones.
- Ciudad completa que funciona un día entero sin tocar nada.
- Desde aquí se ve el **código Arduino (C++) o Python** equivalente al lado de los bloques (Parte 8).

**Robo Royale (2.º BGU).**
- Explorar el mapa.
- Encontrar la ruta más corta a la zona segura (búsqueda de caminos).
- Elegir qué objeto soltar cuando la mochila (una lista) está llena.
- Gana el último robot activo.

## Ruta de programación (8 partes)

| Parte | Concepto | Bloques | Dónde |
|---|---|---|---|
| 1 | Eventos y acciones | al presionar tecla, mover, saltar, coger, pegar, decir | Robo Misiones · Pradera |
| 2 | Bucles, condiciones y sensores | repetir, esperar, por siempre, si, si/si no, sensores | Robo Misiones · Cueva, Hielo, Fábrica |
| 3 | Variables | crear variable, fijar, cambiar, monitor | Huerto Bot |
| 4 | Operadores y lógica | > < =, y, o, no, + − ×, al azar | Huerto Bot, Brawl Bots |
| 5 | Mensajes | enviar mensaje, al recibir | Brawl Bots |
| 6 | Mis bloques | definir, llamar, con parámetro | Brawl Bots, Fútbol Bots |
| 7 | Listas y algoritmos | listas, recorrer, buscar, máquinas de estados, control proporcional | Fútbol Bots, Robo Royale, Ciudad Tycoon |
| 8 | Del bloque al código | ver código Arduino/Python junto a los bloques; modo texto | Ciudad Tycoon |

Reglas al diseñar misiones:
- Un concepto nuevo por misión.
- La primera misión de cada parte es corta y guiada; la última es abierta.
- El mapa obliga a usar el concepto (por ejemplo, el teclado apagado obliga a usar bucles).
- Cada misión tiene pista y solución.

## Extras para después (simuladores Pro)

Ciudad de LEDs (9.º), Explorador espacial (10.º), Fábrica 4.0 (1.º BGU, robots industriales), Rover Pro (2.º BGU, robots móviles: motores, polaridad, seguidor de línea, ultrasónico, control proporcional) y Casa Inteligente (3.º BGU, domótica). Todos usan:
- Monitor serie: ver el número del sensor y luego usarlo.
- Valores reales de Arduino: 0–1023, PWM 0–255, servo 0–180°.
- Una ficha de cada componente, en el orden de clase: componente → conexión → funcionamiento → monitor serie → programación.

## Mejoras generales pendientes

Deshacer, guardar y abrir proyectos `.json`, depuración paso a paso, 3 estrellas por misión, duplicar bloques y zoom, tutorial animado, editor de niveles, modo reto cronometrado, personalizar el robot, pantalla completa y táctil, versión en inglés, panel del profesor con el progreso de la clase y torneo en línea.
