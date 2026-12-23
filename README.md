# El Laboratorio Secreto — Juan Martín, Ingeniero de Redstone

Tablero visual del progreso de Juan Martín en su laboratorio de electrónica. La plataforma acompaña las prácticas físicas con Arduino UNO R3.

## Hardware real del proyecto

La placa de trabajo es **Arduino UNO R3**, no ESP32. El inventario confirmado y los componentes pendientes de identificación están documentados en [data/INVENTARIO.md](data/INVENTARIO.md).

El UNO R3 trabaja a 5 V, cuenta con 14 pines digitales (6 con PWM) y 6 entradas analógicas. En el pinout oficial, I2C utiliza A4 (SDA) y A5 (SCL).

## Cómo funciona el progreso

1. Juan Martín construye una práctica físicamente.
2. El supervisor revisa el montaje y comprueba que funciona.
3. El supervisor registra la aprobación y fecha en `data/estado.xlsx`.
4. El archivo Excel se publica junto con el sitio.
5. La web lee el Excel y representa el progreso, las insignias, XP y el mapa.

La web **no escribe** en el Excel ni aprueba experimentos automáticamente. El ciclo oficial comienza desde cero: las 47 misiones están en `Pendiente`; las pruebas anteriores se conservan como referencia histórica y no otorgan XP ni misiones superadas.

## Archivos principales

- `index.html`: página del laboratorio.
- `assets/js/missions.js`: catálogo, objetivos, requisitos, recompensas y estado de evidencia física.
- `assets/js/app.js`: lectura del Excel y representación de progreso.
- `assets/js/map.js`: mapa de recorrido generado desde las misiones.
- `data/estado.xlsx`: registro administrativo de misiones y canjes de XP.
- `data/INVENTARIO.md`: inventario físico real.
- `guia/GUIA_SUPERVISOR.md`: guía técnica y bitácora del supervisor.

## Estado del proyecto al reinicio

- Las 47 misiones comienzan en estado `Pendiente`.
- Ninguna prueba anterior se acredita como completada en este nuevo ciclo.
- La primera misión se habilita según sus requisitos; las siguientes se van abriendo al validar las anteriores.
- El saldo inicial de XP es 0. Solo se suman recompensas al aprobar una práctica nueva.
- Las hojas `Historial_Misiones_Original`, `Historial_Canjes_Original` y `Conciliacion` conservan el respaldo del registro anterior.
- Las misiones 22–47 son una hoja de ruta futura y deben revisarse contra el inventario real antes de ejecutarse.

## Cómo se agrega una nueva práctica

1. Confirmar primero que el componente existe físicamente.
2. Diseñar y probar el circuito en Arduino UNO R3.
3. Documentar pinout, conexiones, código y solución de errores en la guía.
4. Agregar la misión al catálogo sin cambiar IDs ya registrados.
5. Añadir la fila correspondiente en el Excel si se amplía el catálogo.

## Seguridad y referencia técnica

No conectar motores directamente a pines del Arduino. Verificar siempre voltaje, polaridad y pinout de cada módulo. Mantener agua lejos del UNO, USB y protoboard durante la práctica del sensor de agua.

- [Especificaciones oficiales Arduino UNO Rev3](https://store.arduino.cc/products/arduino-uno-rev3)
- [Pinout oficial Arduino UNO R3](https://docs.arduino.cc/static/c57a658e0f7afad334f6f73e82dfd83d/A000066-full-pinout.pdf)

## Publicación

El sitio es estático y puede publicarse en Cloudflare Pages desde el repositorio. Si el proyecto está configurado con despliegue automático, cada push a la rama conectada provoca una nueva publicación.
