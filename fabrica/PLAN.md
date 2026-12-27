# Fábrica de chocolate 3D (3.º BGU) · plan

Estado: **aprobado el 26-dic-2026. Entregas 1 a 4 hechas.** Cómo está hecho: `LEEME.md`. Aquí no van soluciones: el repositorio es público.

**Decidido por el profesor (26-dic-2026):** 3.º BGU · tipo tycoon, con zonas que se desbloquean · maqueta 3D como la granja de drones ·
la enseñanza empieza desde cero · se juega virtual y también con el kit real conectado · cintas, brazos robots, seguidores de línea y sensores ·
**un solo código maestro para toda la fábrica, sin simular la electrónica de cada máquina, para que las PC no se pongan lentas.**

**Al aprobarlo, el profesor agregó:** los alumnos deciden qué crear y qué módulos necesitan · todo va con dinero y **gana quien más dinero produzca** ·
la electrónica real es solo una parte, para que vean que funciona; la mayoría es programación · lo que el kit no trae se usa igual, simulado ·
la fábrica debe ser muy bonita.

**Después de la entrega 1, el profesor pidió:** la chocolatera es la **primera** de varias fábricas, cada una con sus zonas · se empieza con una parte
pequeña, se va aumentando y al pasar a otra fábrica se vuelve a hacer lo mismo · el dinero es solo de la fábrica personal; en los ejercicios todo está
disponible para programarlo parte por parte · procesos que se puedan hacer de **dos maneras, con precios distintos** · cada vez más detalle, como el
brazo que hace pick and place por coordenadas hasta llenar una caja de 6. Por eso las zonas 3 a 9 de este plan se reparten en las siguientes fábricas.

## 1. La idea

El alumno recibe un galpón casi vacío y lo convierte en una fábrica automática. Toda la fábrica obedece a **un solo código maestro**, que él va
escribiendo por partes. Al ganar una zona, su parte se suma al código maestro y esa máquina queda trabajando sola mientras él programa la
siguiente. Al final, la fábrica entera funciona sola con su código.

**Por qué chocolate:** el cacao es ecuatoriano y su proceso real usa casi todos los sensores del kit: humedad al secar, temperatura al tostar,
nivel en el tanque, luz para clasificar y conteo al empacar. No hay que inventar para qué sirve cada sensor.

**En qué se diferencia de la granja:** allá se programa un dron que obedece órdenes (`avanzar`, `regar`). Aquí se programa **una fábrica
completa**: sensores que avisan, máquinas que reaccionan y todo a la vez.

### El código maestro

- **Una parte por zona:** `clasificar`, `tostar`, `empacar`… El alumno abre una sola parte a la vez; las demás siguen trabajando.
- **Los bloques usan nombres, no pines:** «si `luz del grano` < 400, `compuerta` a la derecha». En la fábrica no hay cables, voltajes ni protoboard.
- **Cada sensor es un número** que sale de lo que pasa en la fábrica: el grano que está debajo, la temperatura del horno, el nivel del tanque.
- **Las partes no se estorban:** el juego las corre por turnos, así que un `esperar` en una zona no detiene a las otras. En un Arduino real sí
  las detendría; eso se explica y se resuelve en la zona 11.
- **La electrónica va aparte y es opcional:** «En tu placa» abre el circuito y el código Arduino con pines de **una sola zona**, con la fábrica en pausa.

## 2. Las zonas

Cada zona enseña **un concepto**, con una máquina y una pieza del kit. Se abren en orden.

| # | Zona | Máquina | Concepto | Pieza del kit |
|---|---|---|---|---|
| | **Nave 1. Encender la fábrica** | | | |
| 1 | Recepción | Cinta de entrada y semáforo | Secuencia: encender, esperar, apagar; `setup` y `loop` | LED |
| 2 | Descarga | Brazo robot sencillo que baja sacos | Repetir | LED y zumbador |
| 3 | Tablero de mando | Velocidad de la cinta | Leer un número, verlo en el monitor serie y usarlo | Potenciómetro |
| | **Nave 2. La fábrica siente** | | | |
| 4 | Clasificación | Compuerta que separa granos claros y oscuros | Si… si no | LDR |
| 5 | Tostado | Horno | Comparar con dos límites, para que no prenda y apague sin parar | Termistor |
| 6 | Secado y seguridad | Secadora con puerta y botón de marcha | Y, o, no | DHT11 y botones |
| 7 | Transporte | **Robot seguidor de línea** | Varios caminos: un «si» dentro de otro | Sensores infrarrojos |
| | **Nave 3. La fábrica cuenta** | | | |
| 8 | Tanque | Chocolate líquido y bomba | Repetir hasta que | Nivel de agua |
| 9 | Empaque | Cajas de 6 barras | Variables: contar y volver a cero | Display y sensor de obstáculos |
| 10 | Paletizado | **Brazo robot con ángulos** | Funciones con números: `mover(base, altura)` | Potenciómetro, para mover el brazo a mano |
| | **Nave 4. La fábrica piensa** | | | |
| 11 | Dos a la vez | Moldes y túnel de frío | Dos cosas en una misma parte, sin parar (`millis`) | LED y botón |
| 12 | Línea completa | Llenar, tapar, sellar, avería | Estados y paro de emergencia | Botones, inclinación y sonido |
| 13 | Despacho | Robot, brazo y camión | Mensajes: una zona avisa a otra | Zumbador y botón |
| 14 | Fábrica automática | Todo junto | Proyecto final y diploma | Lo que elija el alumno |

Motores, cinta, horno, bomba y brazos existen solo en la pantalla, porque el kit no los trae. En la mesa, un LED muestra cuándo se prenden.

## 3. Cómo es cada zona

Igual que la granja, que ya está aprobada:

1. **Aprende:** pantallas cortas con un ejemplo de la vida, la máquina funcionando paso a paso y un programa que se cambia. Con sensores, primero se ve el número y después se usa.
2. **Ejercicios:** 2 fáciles (completar y corregir), 1 medio (desde cero), 1 difícil ★ y 1 extremo ★★. Con los fáciles y el medio se pasa; los otros dos son opcionales.
3. **Instalar:** la máquina entra en «Mi fábrica» con el programa del alumno. Puede mejorarlo cuando quiera.
4. **En tu placa** (opcional): el circuito en el protoboard para armarlo de verdad.

Para pasar una zona nunca hace falta armar un circuito.

## 4. «Mi fábrica»: la parte tycoon

- **Producción de verdad:** los granos pasan por las máquinas en cadena. Si una es lenta o se equivoca, los productos se amontonan ahí. Un letrero
  muestra **dónde está el cuello de botella**, y se arregla programando mejor o comprando una mejora.
- **Dos llaves para crecer:** pasar la zona **abre** la máquina, y las monedas **compran** mejoras. Con monedas no se salta una zona.
- **Las monedas no alcanzan para todo:** cada fábrica sale distinta.
- **Las mejoras retan al programa:** con una cinta más rápida, un programa que solo usa `esperar` empieza a fallar; uno que usa el sensor sigue
  bien. La mejora se prueba antes y se puede quitar.
- **El alumno arma su línea:** compra módulos, los pone en el piso, los mueve, los gira o los vende, y dibuja las cintas arrastrando.
- **Turnos de 2 minutos:** al final se ve la ganancia, qué se vendió y en qué pasó el tiempo cada máquina. Cada turno paga y hay que iniciarlo, así
  que no se gana por dejarlo abierto. **La competencia es por el mejor turno**, no por quién jugó más horas.
- **Pedidos** opcionales (después): «20 cajas de chocolate negro», «ninguna quemada», «gasta poca energía».
- **Tienda:** cintas, motores, brazos, robots de transporte, colores del galpón, luces, sabores, logotipo y uniforme.

## 5. El kit de verdad

Se reutiliza lo hecho en la granja («Mi kit», Chrome o Edge, cable USB), con los mismos pines y el mismo programa puente donde se pueda:

- **Rápida:** los sensores reales mueven la fábrica de la pantalla. Se tapa el LDR y la compuerta cambia; se gira la perilla y la cinta acelera.
- **De verdad:** la placa lleva la parte de una zona y manda sobre esa máquina; el código maestro del juego mueve las demás.

Siempre es **una sola placa** conectada, aunque la fábrica tenga las 14 zonas.

Sin placa, todo se gana igual con los controles de la pantalla. **Esa conexión todavía no se ha probado con un Arduino real**; conviene probarla antes de la nave 2.

## 6. Cómo se construye

- Carpeta `fabrica/`, un solo HTML sin internet, avance propio en el navegador y enlace corto. No cambia los otros juegos.
- 3D con three.js incrustado (licencia MIT, sin internet): se ve mejor que el motor de la granja y dibuja muchas máquinas iguales de una vez. El
  protoboard del Banco y la conexión por USB de la granja entran con «En tu placa».
- Nuevo: simulación de cintas y productos, brazos con articulaciones, seguidor de línea y el código maestro por turnos.
- Versión del profesor y soluciones, privadas, fuera del repositorio.
- Pruebas automáticas: cada ejercicio se gana con su solución y no se gana sin el concepto.

**Para que no se ponga lenta:**

- La electrónica no se calcula en la fábrica. El código maestro da unos pocos turnos por segundo; el movimiento entre turnos es solo dibujo.
- Hay un límite de productos a la vista: los que salen se reutilizan en lugar de crear otros.
- Las zonas lejanas se dibujan con menos detalle, y hay una opción de gráficos bajos.
- **Se mide desde la entrega 1** con las 14 zonas funcionando a la vez, con máquinas de relleno, y se prueba en una PC del laboratorio. Si va lenta, se corrige antes de seguir.

| Entrega | Qué trae |
|---|---|
| 1 ✅ | El código maestro, el dinero, la tienda de módulos, los turnos, la prueba de velocidad con la fábrica llena, el galpón 3D con todas las zonas a la vista (cerradas) y **las zonas 1 y 2 jugables**: cinta, semáforo y primer brazo |
| 2 ✅ | **Fábrica de café**: coordenadas, variables y sensores; dos maneras de hacer cada proceso; competencia del curso |
| 3 ✅ | **Fábrica de jugos**: clasificar con «si… si no», tanque con dos límites, robot seguidor de línea y el kit conectado |
| 4 ✅ | **Fábrica de helados**: brazo por ángulos, bloques propios, «y / o», señal entre máquinas, el kit completo, proyecto final y diploma |
| 5 ✅ | **Frutas**: cada una se prepara y se paga distinto, el alumno escoge cuál poner, helados de Salcedo por capas e informe por sabor |
| 6 ✅ | **Fábrica de juguetes**: cortes dibujados con números, hoja de pedidos con listas, horno de pintura controlado con cuentas y nuevo proyecto final |
| 7 ✅ | **Mapa de niveles** y **fábrica de enlatados**: almacén, llenado, tapado y revisión se programan uno por uno y luego se unen; el proyecto final y el diploma pasan aquí |
| 8 ✅ | **Aspecto**: cada fábrica es una maqueta con su paisaje, carteles, luces y colores propios; toldo, robot guía y tienda nuevos |
| 9 ✅ | **Taller y sonido**: cada módulo se ve y se prueba solo, con los pines de su Arduino, a mano o bloque por bloque; sonidos hechos con código |
| 10 ✅ | **Nivel avanzado de los enlatados**: cada módulo motor por motor, con sus sensores; 20 ejercicios opcionales y los dos niveles en la fábrica propia |

Después de cada entrega el profesor la juega y dice qué cambiar.

## 7. Por confirmar

- Probar la conexión con un Arduino real.
- Medir la velocidad en una PC del laboratorio (`index.html#velocidad`).
- Que el profesor juegue las seis fábricas y diga si los precios y la dificultad están bien.
