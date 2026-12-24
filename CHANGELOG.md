# Cambios

## 0.7.0 · 24/12/2026
### Añadido
- Importador de Claude Code: lee un ZIP con las sesiones guardadas en el ordenador, también las de VS Code.

## 0.6.1 · 24/12/2026
### Corregido
- El comprobador deja elegir archivos `.jsonl`, como el historial de Claude Code.

## 0.6.0 · 24/12/2026
### Añadido
- Pantalla «Habéis construido»: proyectos hechos con Claude Code, desde un archivo propio (`herramientas/proyectos.mjs`).

## 0.5.1 · 24/12/2026
### Corregido
- Se explica que la exportación de Claude Code no trae conversaciones.

## 0.5.0 · 24/12/2026
### Añadido
- Se pueden ir sumando archivos: todo acaba en un solo resumen, sin repetir conversaciones.
### Corregido
- El comprobador lee a trozos: ya no falla con exportaciones enormes, como la de Claude Code, y entiende JSON por líneas.
- Los ZIP de archivos enormes (ZIP64) se abren bien.

## 0.4.0 · 24/12/2026
### Añadido
- Portada para elegir el archivo, con ayuda para conseguirlo y ejemplo.
- Importador de Claude: lee el ZIP en segundo plano, sin que los chats salgan del navegador.
- Elección de año si el archivo tiene más de uno, y botón para salir de la historia.

## 0.3.0 · 24/12/2026
### Añadido
- Preparada para Vercel, con cabeceras que impiden a la página enviar datos.
- El comprobador de exportaciones, en `/comprobador`.
- Página 404 e icono para la pantalla de inicio.

## 0.2.1 · 24/12/2026
### Añadido
- Comprobador del formato de una exportación (`herramientas/ver-formato.html`), sin enseñar contenido.
### Cambiado
- Reglas de personalidad validadas.

## 0.2.0 · 24/12/2026
### Añadido
- Las 11 pantallas de la historia.
- Seis personalidades dibujadas, con reglas propuestas.
- Cálculo completo del año desde el formato común: horas, calendario, racha, palabras, temas, reparto y modales.
### Corregido
- El reloj se encuadra solo: ya no pisa el texto cuando la hora punta cae abajo.
- Una pantalla sin dato se omite.

## 0.1.0 · 24/12/2026
### Añadido
- Muestra visual con datos inventados: apertura, tu hora y personalidad.
- Avance automático, toque, mantener para pausar, teclado y movimiento reducido.
- Pruebas de cálculo y de navegador.
