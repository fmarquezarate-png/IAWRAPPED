# Catálogo de movimientos

Parámetros orientativos: se ajustan al sistema de cada producto.

## Cambios de vista
| Nombre | Cuándo | Cómo | Evita |
|---|---|---|---|
| Crossfade | Cambia el contenido, no el lugar | 180–320 ms, contenedor estable | Que salte el tamaño |
| Shared element | Una tarjeta se convierte en su detalle | 250–400 ms, 1–2 protagonistas; View Transitions con crossfade de reserva | Deformar texto |
| Carousel depth | Un carrusel con protagonista | Laterales a escala 0,85–0,92 y opacidad 0,6; el blur es caro en móvil | Laterales irreconocibles |
| Barrido circular (wipe) | Cambio global de tema o capítulo | `clip-path: circle()` desde el punto tocado, 400–600 ms | Nacer del centro sin motivo |
| Menú con origen | Todo menú o popover | Escala 0,85→1 desde su botón, 160–220 ms; salida más rápida | Aparecer de la nada |
| Pastilla que se desliza | Pestañas y segmentados | `transform`, 200–300 ms; solo se mueve el fondo | Deformar la etiqueta |

## Datos y avisos
| Nombre | Cuándo | Cómo | Evita |
|---|---|---|---|
| Odómetro | Una cifra protagonista | Columnas de dígitos con `translateY`, 400–700 ms, cascada de 30–60 ms | Tablas comparativas o tiempo real |
| Barras que crecen | Un gráfico al entrar | `scaleY` desde la base, una vez | Bucle; ejes que engañan |
| Check que se dibuja | Éxito importante | Círculo y luego trazo, 300–500 ms, con texto | En cada autoguardado |
| Decodificar texto | Titular de marca, puntual | 400–1000 ms, ancho reservado | Párrafos, errores, lectura diaria |
| Skeleton → contenido | Carga con forma conocida | Misma geometría, fundido 250–400 ms | Mostrarlo si tarda menos de 300 ms |
| Botón → progreso | Subir, exportar, procesar | El botón es la barra, con progreso real | Quedarse en un 90 % falso |
| Pila de avisos | Llegan varios | 3–4 visibles, cierre y Deshacer | Avisos críticos en la pila |
| Plegar al borrar | Quitar de una lista | Opacidad y hermanos con FLIP, 250–350 ms | Borrar sin deshacer |

## Gestos y controles
| Nombre | Cuándo | Cómo | Evita |
|---|---|---|---|
| Hundir al pulsar | Cualquier botón | Escala 0,97–0,98, 100–200 ms | Reducir la zona táctil |
| Encajar (snap) | Interruptores | Leve sobrepaso de 1–2 px | Rebotes largos |
| Squash & stretch | Objetos con cuerpo | 2–10 %; vuelve exacto al reposo | Sobre texto |
| Mantener para confirmar | Acción destructiva | 800–1500 ms con progreso; soltar cancela; alternativa de teclado | Único camino |
| Deslizar fila | Acciones frecuentes en móvil | Umbral 35–60 %, Deshacer y botón alternativo | Gesto oculto sin alternativa |
| Levantar al arrastrar | Reordenar | Escala 1,02–1,05, sombra y hueco en vivo | Que el resto salte al soltar |
| Goma en el límite | Final de lista o rango | Resistencia creciente y vuelta | Donde no hay límite |
| Botón magnético | CTA único, en escritorio | 6–12 px de atracción | Táctil; botones secundarios |

## Efectos de página (uno protagonista por página o capítulo)
Elige por lo que necesita quien mira, no por lo vistoso.

| Necesidad | Efecto | Coste |
|---|---|---|
| Grabar una idea en segundos | Tipografía cinética: una frase, legible en menos de 2 s | Bajo |
| Imaginarse en un lugar | Parallax por capas; el texto y el CTA quietos | Medio |
| Entender algo complejo por pasos | Scrollytelling; el texto se entiende sin el efecto | Medio |
| Ver que muchas piezas forman un todo | Partículas que forman una figura; cientos en móvil | Alto |
| Revelar tras una espera | Explosión de puntos con destino; una sola vez | Alto en el pico |
| Pasar de capítulo sin corte | Distorsión líquida; en móvil, crossfade | Alto |
| Comparar una transformación | Antes/después con divisor accesible | Bajo-medio |
| Destacar una palabra que rota | Tablillas (split-flap); nunca precios ni fechas | Bajo-medio |
| Comparar 3–5 estilos | Acordeón de imágenes | Bajo-medio |
| Examinar un objeto | 3D o despiece, siempre opcional y con foto de reserva | Alto |
| Descubrir una capa oculta | Foco/linterna, con acceso normal al contenido | Medio |
| Jugar con la marca | Titular con gravedad o navegación jugable; salida siempre visible | Alto |

## Iconos animados
- Es un inventario por momentos: espera, control, confirmación, media, compra, navegación y archivo. Un mismo momento usa siempre la misma pieza.
- La animación vive dentro del icono (SVG + CSS, `currentColor`) y se entiende en blanco y negro.
- Esperas: indeterminado si es corta; con progreso real si es larga; esqueleto si se conoce la forma.
- Error y éxito se distinguen por la forma (cruz / check), animan una vez y llevan texto.
- Como mucho 2–3 bucles visibles a la vez.

## Principios para juzgar
- **Movimiento:** anticipación solo en protagonistas; asentamiento de 100–200 ms sin varios rebotes; arcos solo en trayectos largos; lo secundario nunca llama más que lo principal; exagera solo confirmaciones y logros.
- **Uso:** objetivos grandes y cerca del pulgar; pocas opciones a la vez; grupos de 4–5; reconocer antes que recordar; lo familiar es usabilidad gratis; una sola cosa destacada; progreso honesto que nunca retrocede; que la complejidad la pague el sistema; la solución más simple que cumpla.
