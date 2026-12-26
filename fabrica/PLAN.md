# Fábrica de chocolate 3D (3.º BGU) · plan

Estado: **propuesta, falta que el profesor la apruebe.** El nombre y el producto son una sugerencia. Aquí no van soluciones: el repositorio es público.

**Decidido por el profesor (26-dic-2026):** 3.º BGU · tipo tycoon, con zonas que se desbloquean · maqueta 3D como la granja de drones ·
la enseñanza empieza desde cero · se juega virtual y también con el kit real conectado · cintas, brazos robots, seguidores de línea y sensores.

## 1. La idea

El alumno recibe un galpón casi vacío y lo convierte en una fábrica automática. Cada máquina tiene su propio Arduino, y **el programa que él hizo
es el que la mueve**. Al ganar una zona, su programa se queda trabajando ahí mientras él programa la siguiente. Al final, toda la fábrica
funciona sola con sus programas.

**Por qué chocolate:** el cacao es ecuatoriano y su proceso real usa casi todos los sensores del kit: humedad al secar, temperatura al tostar,
nivel en el tanque, luz para clasificar y conteo al empacar. No hay que inventar para qué sirve cada sensor.

**En qué se diferencia de la granja:** allá se programa un dron que obedece órdenes (`avanzar`, `regar`). Aquí se programa **la placa**:
pines, entradas y salidas, como en una máquina de verdad.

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
| 11 | Dos a la vez | Moldes y túnel de frío | Tiempo sin parar (`millis`) | LED y botón |
| 12 | Línea completa | Llenar, tapar, sellar, avería | Estados y paro de emergencia | Botones, inclinación y sonido |
| 13 | Despacho | Robot, brazo y camión | Mensajes entre dos Arduinos | Dos placas |
| 14 | Fábrica automática | Todo junto | Proyecto final y diploma | Lo que elija el alumno |

Motores, cinta, horno, bomba y brazos son **simulados**, porque el kit no los trae. En la mesa, un LED en ese mismo pin muestra cuándo la placa los prende.

## 3. Cómo es cada zona

Igual que la granja, que ya está aprobada:

1. **Aprende:** pantallas cortas con un ejemplo de la vida, la máquina funcionando paso a paso y un programa que se cambia. Con sensores, primero se ve el número y después se usa.
2. **Ejercicios:** 2 fáciles (completar y corregir), 1 medio (desde cero), 1 difícil ★ y 1 extremo ★★. Con los fáciles y el medio se pasa; los otros dos son opcionales.
3. **Instalar:** la máquina entra en «Mi fábrica» con el programa del alumno. Puede mejorarlo cuando quiera.
4. **En tu placa** (opcional): el circuito en el protoboard para armarlo de verdad.

En las zonas 1 a 7 el circuito viene armado. Desde la 8 lo conecta el alumno en el protoboard.

## 4. «Mi fábrica»: la parte tycoon

- **Producción de verdad:** los granos pasan por las máquinas en cadena. Si una es lenta o se equivoca, los productos se amontonan ahí. Un letrero
  muestra **dónde está el cuello de botella**, y se arregla programando mejor o comprando una mejora.
- **Dos llaves para crecer:** pasar la zona **abre** la máquina, y las monedas **compran** mejoras. Con monedas no se salta una zona.
- **Las monedas no alcanzan para todo:** cada fábrica sale distinta.
- **Las mejoras retan al programa:** con una cinta más rápida, un programa que solo usa `esperar` empieza a fallar; uno que usa el sensor sigue
  bien. La mejora se prueba antes y se puede quitar.
- **Pedidos** opcionales: «20 cajas de chocolate negro», «ninguna quemada», «gasta poca energía».
- **No se gana por dejarlo abierto:** pagan los ejercicios, los pedidos y superar el propio récord.
- **Tienda:** cintas, motores, brazos, robots de transporte, colores del galpón, luces, sabores, logotipo y uniforme.

## 5. El kit de verdad

Se reutiliza lo hecho en la granja («Mi kit», Chrome o Edge, cable USB), con los mismos pines y el mismo programa puente donde se pueda:

- **Rápida:** los sensores reales mueven la fábrica de la pantalla. Se tapa el LDR y la compuerta cambia; se gira la perilla y la cinta acelera.
- **De verdad:** la placa lleva el programa del alumno y manda sobre la máquina de la pantalla.

Sin placa, todo se gana igual con los controles de la pantalla. **Esa conexión todavía no se ha probado con un Arduino real**; conviene probarla antes de la nave 2.

## 6. Cómo se construye

- Carpeta `fabrica/`, un solo HTML sin internet, avance propio en el navegador y enlace corto. No cambia los otros juegos.
- Del Banco del profesor: motor 3D, bloques a código Arduino y protoboard. De la granja: editor, «Paso a paso», deshacer y la conexión por USB.
- Nuevo: simulación de cintas y productos, brazos con articulaciones, seguidor de línea y varias placas trabajando a la vez.
- Versión del profesor y soluciones, privadas, fuera del repositorio.
- Pruebas automáticas: cada ejercicio se gana con su solución y no se gana sin el concepto.

| Entrega | Qué trae |
|---|---|
| 1 | El galpón 3D con todas las zonas a la vista (cerradas) y **las zonas 1 y 2 jugables**: cinta, semáforo y primer brazo |
| 2 | Zona 3, «Mi fábrica» con producción, cuello de botella y tienda |
| 3 | Nave 2, con el seguidor de línea y la placa conectada |
| 4 | Nave 3, con el brazo por ángulos |
| 5 | Nave 4, proyecto final y diploma |

Después de cada entrega el profesor la juega y dice qué cambiar.

## 7. Por confirmar

1. ¿Chocolate, u otro producto (juguetes, robots, bebidas)?
2. ¿Cuántos sensores infrarrojos trae el kit? El seguidor de línea usa dos. Si hay uno, el segundo se simula con un botón.
3. ¿El kit trae motor paso a paso o servo? La granja dice que no hay servo ni motor, pero el Banco incluye los dos. Si los hay, el brazo o la cinta podrían moverse también en la mesa.
