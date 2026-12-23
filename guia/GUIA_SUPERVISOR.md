# Guía del Supervisor — El Laboratorio Secreto
## Versión ajustada al kit físico Arduino UNO R3

Esta guía describe el laboratorio que realmente tenemos con Juan Martín. La prioridad es que la plataforma represente el kit real y el progreso validado en el nuevo ciclo. **Reinicio oficial: las 47 misiones comienzan en Pendiente.** Las pruebas anteriores son antecedentes de aprendizaje, no aprobaciones ni XP de este ciclo.

## 1. Plataforma y reglas eléctricas

El cerebro del proyecto es **Arduino UNO R3**, no ESP32.

- Lógica y operación: 5 V.
- Entradas analógicas: A0–A5, lectura habitual de 0 a 1023.
- Pines digitales: D0–D13.
- Pines PWM: D3, D5, D6, D9, D10 y D11 (marcados con ~).
- I2C: SDA en A4 y SCL en A5.
- Corriente recomendada por pin I/O: no superar 20 mA; nunca alimentar motores directamente desde un pin.
- Alimentación por USB para las prácticas habituales. No aplicar voltajes externos sin verificar la fuente y la conexión.

Referencia oficial: [Arduino UNO Rev3 — especificaciones](https://store.arduino.cc/products/arduino-uno-rev3).

### Reglas de montaje
1. Desconectar el USB antes de modificar el cableado.
2. Comprobar polaridad de LED, buzzer y sensores antes de energizar.
3. Cada LED discreto debe llevar resistencia limitadora (normalmente 220 Ω en nuestro kit).
4. En la protoboard, los grupos de cinco agujeros de cada fila central están conectados internamente. No asumir que todos los agujeros están unidos; revisar los cortes y la distribución de la placa.
5. No conectar motores, hélices ni cargas externas directamente a un pin del Arduino.
6. No mojar el Arduino, la protoboard ni las conexiones al probar el sensor de agua. Solo acercar la parte sensora según su diseño y mantener la electrónica seca.
7. No asumir que un módulo acepta 3,3 V: revisar las marcas del módulo y usar la referencia correcta del UNO.

## 2. Inventario físico

El inventario detallado y su estado se mantiene en [data/INVENTARIO.md](../data/INVENTARIO.md).

### Confirmados en el laboratorio
- Arduino UNO R3, protoboard y cables Dupont.
- LEDs y resistencias de 220 Ω, 1 kΩ y 10 kΩ.
- Botones pulsadores y potenciómetro.
- Buzzer activo y buzzer pasivo.
- Módulo DHT11 azul de 3 pines.
- Fotoresistencia LDR.
- Sensor de agua (disponible; pendiente de identificar pines y probar).

### Disponibles, pero requieren identificación o validación
- Display de un dígito 5161AS, 10 pines.
- NTC.
- Sensor de inclinación SW-520D.
- Módulo LM35-DZ (identificación probable, validar serigrafía).
- Módulo de micrófono.
- Dos módulos adicionales aún sin identificar.

### No registrar como disponibles hasta confirmarlos o adquirirlos
LED RGB, relé, PIR HC-SR501, sensor IR de obstáculos, pantalla OLED, motor y hélice.

## 3. Bitácora y reinicio del progreso

Los números se conservan para mantener la correspondencia con el Excel. Aunque existen pruebas y montajes anteriores documentados, el proyecto oficial comienza desde cero: **ninguna misión está completada y no se acredita XP previo**. El historial anterior queda únicamente como referencia en las hojas `Historial_*_Original` y `Conciliacion` del Excel.

La tabla siguiente es una referencia histórica de lo que se había probado antes del reinicio; no representa el estado actual de las misiones:

| N.º | Experimento | Estado de evidencia |
|---:|---|---|
| 01 | Primer LED encendido | Confirmado |
| 02 | LED intermitente | Confirmado |
| 03 | Semáforo de tres luces | Confirmado |
| 04 | Semáforo con botón | Confirmado |
| 05 | Paso peatonal | Por confirmar en bitácora |
| 06 | Tres botones y tres luces | Confirmado |
| 07 | Control de brillo con potenciómetro | Confirmado |
| 08 | Control de parpadeo con potenciómetro | Confirmado |
| 09 | Semáforo con potenciómetro | Por confirmar en bitácora |
| 10 | Semáforo con tiempos variables | Por confirmar en bitácora |
| 11 | Primer sonido | Confirmado |
| 12 | Ritmos y alarmas | Confirmado |
| 13 | Laboratorio de frecuencias | Confirmado |
| 14 | Alarma secreta | Confirmado |
| 15 | Teclado musical | Confirmado |
| 16 | Semáforo sonoro | Preparado; falta confirmar prueba física |
| 17 | Estación meteorológica DHT11 | Confirmado |
| 18 | Alarma de temperatura | Código preparado; falta confirmar prueba física |
| 19 | Detector de oscuridad LDR | Confirmado |
| 20 | Lámpara automática con LDR | Confirmado |
| 21 | Detector de agua | Siguiente práctica; aún no probado |

**Nota de evidencia:** 05, 09 y 10 aparecen en la cronología de trabajo, pero no tenemos evidencia suficientemente clara para marcarlos como construidos y probados. Se dejan como “Por confirmar”. Los experimentos 16 y 18 tienen trabajo preparado, pero no se da por hecha la prueba física.

## 4. Valores observados del LDR

En las pruebas registradas se observaron aproximadamente:
- Luz intensa: 1023.
- Iluminación ambiente: 680.
- Oscuridad/tapado: 60.

Estos valores dependen del divisor de voltaje y del cableado. Antes de definir la condición del programa, medir el sensor en el montaje real y fijar el umbral con esos datos. No copiar una comparación `>` o `<` sin verificar qué significa en el circuito actual.

## 5. DHT11 del kit

Tenemos un módulo DHT11 azul de tres pines. Antes de conectar, verificar la serigrafía del módulo y no confundir el orden de pines con el de otro modelo. En las notas del montaje se identificó la conexión como señal, positivo y negativo; validar cada marca impresa antes de alimentar.

La estación meteorológica (experimento 17) ya fue probada con éxito. La alarma de temperatura (18) está preparada, pero no debe mostrarse como superada hasta probarla con el UNO R3.

## 6. Siguiente práctica: experimento 21 — Detector de agua

Objetivo: conocer la respuesta del sensor en seco y al contacto con agua.

Antes de conectar:
1. Fotografiar o leer las etiquetas de todos los pines del módulo.
2. Confirmar si tiene pines de alimentación, señal analógica y/o salida digital.
3. Identificar el voltaje permitido por el módulo.
4. Mantener Arduino, USB, protoboard y uniones eléctricas lejos del agua.
5. Hacer primero una lectura en seco y después una prueba controlada con la parte sensora.
6. Registrar los valores observados antes de escribir la lógica de alarma.

No se fija todavía un pin analógico ni una polaridad de lectura: primero debemos identificar el módulo real que tenemos.

## 7. Misiones futuras

Las misiones 22–47 se conservan como ideas de aprendizaje y expansión, pero quedan marcadas como **Futuras**. Algunas requieren componentes que no están confirmados en el inventario actual. No deben desbloquearse ni presentarse como prácticas ya realizadas solo porque aparezcan en el mapa.

## 8. Flujo de aprobación y XP

El saldo inicial del nuevo ciclo es **0 XP** y las 47 misiones están **Pendientes**. Una práctica previa no se marca como completada por haber funcionado antes del reinicio.

- La web muestra el contenido fijo de `assets/js/missions.js`.
- `data/estado.xlsx` conserva el estado administrativo de las misiones y los canjes de XP.
- El supervisor aprueba una práctica después de verla funcionar físicamente.
- No marcar una misión como completada solo porque el código esté escrito o el circuito esté preparado.
- La plataforma no escribe en el Excel: el supervisor actualiza el archivo y publica la nueva versión.

## 9. Regla de enseñanza

Cada práctica tendrá objetivo, materiales reales, tabla de conexiones pin por pin, montaje explicado fila por fila de la protoboard, código completo, explicación sencilla, resultado esperado y solución de errores. No avanzar a la siguiente hasta comprobar el montaje actual.
