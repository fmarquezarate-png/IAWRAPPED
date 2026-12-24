# Patrones de interfaz

Solo si el proyecto los necesita. Un lenguaje visual por producto: no mezcles dos.

## Acceso (entrar, registrarse, recuperar)
- Un solo flujo con estados: misma carcasa, campos y botón en el mismo sitio; el correo escrito sobrevive al cambiar.
- La interfaz habla con una capa propia (`entrar`, `crear`, `enviarCodigo`, `verificarCodigo`), nunca directamente con el proveedor; esa capa traduce los errores.
- El progreso se premia pronto y el error se muestra tarde y junto al campo. Mostrar contraseña sustituye a repetirla.
- Código de un solo uso: un campo que acepta pegar, `autocomplete="one-time-code"`, foco automático y anuncio al lector.
- Contraseña → código puede transformarse en el mismo recuadro (350–550 ms); la vuelta es el camino inverso.
- No reveles si un correo existe. Intentos, caducidad y verificación viven en el servidor.

## Barra lateral plegable
- Solo si hay 6 o más destinos, escritorio y sesiones largas. Por debajo de ~900 px, barra inferior.
- Plegada 64–76 px, abierta 240–280 px; **los iconos no se mueven** entre estados. Etiquetas con fundido.
- Activo con fondo + texto + `aria-current`; `aria-expanded` en grupos; nombres visibles al plegar; recuerda el estado.

## Cristal con refracción
- El blur solo aplana. La refracción usa `feDisplacementMap` con un mapa neutro en el centro y curvado en los bordes.
- `backdrop-filter: url()` funciona en Chromium. **No cuentes con él en iPhone:** diseña primero la reserva (blur ligero, tinte y brillo de borde).
- Pocas piezas, probadas sobre fondos variados y con el peor contraste. Respeta `prefers-reduced-transparency`.

## Superficies suaves (neumorfismo) y líquidas
- Un tono común, una dirección de luz, un acento. Relieve hacia fuera o hacia dentro con las mismas dos sombras.
- **Riesgo estructural: contraste.** Texto 4,5:1, borde perceptible en campos y foco nítido. Si no pasa, se descarta el estilo.
- Efecto gota (blur + contraste de alfa en SVG): solo sobre formas, nunca sobre texto; 2–3 grupos como máximo.
- Para apps de calma con pocos widgets. No para tablas, formularios largos ni compras.

## Ola que revela
- Dos estados de la misma tarjeta; la ola tiene sentido de ida y la vuelta es la misma en reversa.
- Unos 600–800 ms, reservada a un momento de marca. El formulario nunca espera a la ola.
- Animar el atributo `d` por CSS no va en todos los navegadores: usa `clip-path: polygon()` o interpola a mano.

## Compra y formularios clave
- Un botón principal por pantalla, total real desde el principio, validación al salir del campo, valores por defecto sensatos, búsqueda que perdona erratas. Sin urgencia falsa.
