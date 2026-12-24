# Propuesta (24/12/2026)

## Objetivo
Una web donde sueltas el archivo de tus chats con la IA y, en menos de un minuto, ves tu año contado en unas 11 pantallas verticales, con el impacto de un resumen anual de música y una imagen final para compartir.

**Qué la hace distinta:** junta varias IA en un solo resumen, en castellano y sin subir tus chats a ningún servidor.

## El recorrido
1. **Portada:** la idea, la promesa de privacidad y dos botones: «Importar mi año» y «Ver un ejemplo».
2. **Importar:** eliges tu IA, ves cómo pedir el archivo y lo sueltas. Puedes añadir más de una.
3. **Comprobar:** «He encontrado 812 conversaciones entre el 3 de enero y hoy» (cifra de ejemplo). Se confirma antes de empezar.
4. **La historia:** toque a la derecha avanza, a la izquierda vuelve, mantener pausa.
5. **Compartir:** imagen vertical en la que eliges qué datos salen.

## Decisiones
**Las siete recomendaciones quedaron validadas por Fran el 24/12/2026** ([registro](../decisiones/2026-12-24_criterios-iniciales.md)).

| # | Decisión | Recomendación | Por qué |
|---|---|---|---|
| 1 | Qué se importa primero | **ChatGPT y Claude**; Gemini en la segunda versión | Traen conversaciones completas. La de Gemini es un registro de actividad con otra forma |
| 2 | Dónde se procesa | **Todo en el navegador**, sin cuentas ni base de datos | Son chats muy personales; también evita coste y riesgo |
| 3 | Análisis de temas | **Por palabras, sin IA**, marcado como aproximado | Usar una IA obligaría a enviar tus chats fuera. Pierde finura, gana confianza |
| 4 | Dirección visual | **«Cartel sonoro»** (ver guion) | Tiene la energía que buscas sin ser una copia |
| 5 | Para quién | **Pública y sin registro**: cualquiera con el enlace hace el suyo | No guardamos nada, así que abrirla no añade datos que proteger |
| 6 | Música | **Sin música** en la primera versión | Hacen falta derechos y el móvil bloquea el sonido automático |
| 7 | Técnica | **React + Vite en Vercel** | La combinación que Fran ya usa; una sola página |

## Primera versión
Importar ChatGPT y Claude, ejemplo inventado, la historia, imagen para compartir y uso completo en móvil.

**Fuera por ahora:** cuentas, guardar resúmenes, comparar con amigos, vídeo, música, Gemini y otros idiomas.

## Riesgos
- **El archivo tarda.** ChatGPT avisa de hasta 7 días y el enlace caduca a las 24 horas. Por eso existe «Ver un ejemplo».
- **El formato puede cambiar.** Cada importador comprueba lo que recibe y avisa si no lo reconoce.
- **Exportaciones enormes en el móvil.** Se leen en segundo plano y con límite de tamaño; hay que probarlo en un iPhone real.
- **El nombre.** «Wrapped» se asocia a Spotify. Para uso personal sirve; si se promociona, conviene revisarlo o cambiarlo.

## Orden de trabajo
1. ~~Cerrar las decisiones.~~ Hecho.
2. Comprobar el formato con archivos reales, **en el ordenador de Fran o fuera del repo**.
3. Tres pantallas de muestra con datos inventados para validar el estilo. **Hechas y validadas (0.1.0); las 11 pantallas, en la 0.2.0.**
4. Importadores y cálculo, con pruebas. **Claude, hecho (0.4.0)**; falta ChatGPT.
5. Historia completa, compartir, revisión y publicación.
