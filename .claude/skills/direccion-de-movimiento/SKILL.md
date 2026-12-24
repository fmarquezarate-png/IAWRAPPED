---
name: direccion-de-movimiento
description: Decide qué se anima, qué no y con qué parámetros en una interfaz web (transiciones, microinteracciones, efectos de página, celebraciones tipo Wrapped). Úsala antes de diseñar o programar cualquier movimiento, al revisar si una animación sobra o va lenta, o cuando se pida que algo "se vea premium" o "se mueva bien".
---

# Dirección de movimiento

**Regla madre: nombrarlo o no hacerlo.** Si un movimiento no tiene nombre técnico y una frase que lo justifique en este proyecto, no entra. Cero animaciones nuevas es un resultado válido.

## Procedimiento

1. **Brief en 5 líneas:** qué es, para quién, plataforma, sensación buscada, qué no puede estorbar.
2. **Lista los momentos** (abrir, cambiar, cargar, acertar, fallar, celebrar) y su frecuencia: única, ocasional o constante.
3. **Elige técnica** en `references/catalogo.md`. Para un patrón de interfaz concreto (acceso, barra lateral, cristal, widgets suaves): `references/patrones-de-interfaz.md`.
4. **Veredicto por técnica: APLICAR / ADAPTAR / DESCARTAR**, con una frase. Los descartes también se apuntan.
5. **Construye primero sin movimiento.** Si al quitar la animación la pantalla se entiende peor, falla la jerarquía, no la animación.
6. **Verifica** con la lista del final.

## Presupuestos

| Momento | Duración |
|---|---|
| Respuesta al toque | 100–200 ms, y empieza a reaccionar en menos de 100 ms |
| Cambio dentro de la interfaz | menos de 300 ms |
| Cambio de vista | 250–400 ms |
| Marca o celebración (se ve una vez) | puede pasar de 500 ms, siempre saltable |
| Escalonado entre hermanos | 20–60 ms por elemento; en total, menos de 300 ms en uso diario |

- Si algo tarda más de 400 ms, hay señal inmediata de que se está trabajando.
- **Frecuencia manda:** lo que se usa cien veces al día casi no se anima; lo que se ve una vez puede tener ceremonia. Confundirlos es el error más común: celebración diaria = ruido; celebración sobria = funeral.
- Un protagonista en movimiento a la vez. Dos efectos combinados por transición, como máximo.
- Un solo sistema de transiciones por producto. Reutiliza el que ya exista antes de inventar otro.

## Reglas técnicas

- Anima `transform` y `opacity`; también `clip-path` y el trazo SVG. Evita `width`, `height`, `top`, `left` y sombras grandes.
- Entradas con ease-out, salidas con ease-in, trayectos entre dos puntos con curva simétrica. `linear` solo para progreso continuo.
- **Interrumpible:** si la persona cambia de idea, se responde desde el estado actual.
- Cifras que cambian: ancho fijo (`font-variant-numeric: tabular-nums`) para que no bailen.
- Pausa los bucles y los canvas fuera de pantalla y con la pestaña oculta.
- Efectos que dependen del cursor no existen en el móvil: dales equivalente táctil o quítalos.

## Accesibilidad

- `prefers-reduced-motion` es un modo completo: cambio instantáneo o fundido corto, con la misma información.
- El movimiento y el color nunca son la única señal: acompáñalos de texto, forma o icono.
- El texto y las cifras finales están en el DOM desde el principio; la versión animada va con `aria-hidden`.
- Sin destellos ni cambios bruscos de luminosidad repetidos.
- Foco visible durante y después; zonas táctiles de 44 px aunque el dibujo sea menor.

## Secuencias que cuentan una historia (tipo Wrapped)

- **Una idea por pantalla** y un solo pico en todo el relato; se recuerda el pico y el final.
- Cada pantalla termina donde empieza la siguiente (un color, una forma o una cifra que continúa).
- Lo primero y lo último es lo que queda: abre con gancho, cierra con lo que se comparte.
- El usuario controla: avanzar, volver, pausar y salir siempre a mano. Nada esencial depende de esperar.
- La celebración va después del dato, nunca en su lugar.

## Lista final

- [ ] Cada movimiento tiene nombre, motivo y parámetros.
- [ ] Descartes apuntados con su motivo.
- [ ] Probado con movimiento reducido: se entiende igual.
- [ ] Probado repitiendo rápido el gesto e interrumpiéndolo a la mitad.
- [ ] Fluido en un móvil de gama media (si solo se probó emulado, decirlo).
- [ ] Con movimiento, la tarea principal no tarda más que sin él.

