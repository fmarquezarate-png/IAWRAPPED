---
name: publicar-web
description: Revisión final de una web o app antes de publicarla o abrirla a más gente: legal, seguridad, compartir, rendimiento, accesibilidad, robustez y servidor. Úsala antes del primer despliegue público, de un cambio grande o de compartir el enlace con usuarios.
---

# Publicar web

Cada punto termina en **hecho** (con prueba), **pendiente** (qué falta y quién) o **no aplica** (motivo). «Todo listo» sin desglose no vale. Los marcados con ⛔ bloquean la publicación.

## Web pública
| # | Punto | Prueba |
|---|---|---|
| 1 ⛔ | Privacidad: dice lo que la app hace de verdad | Enlazada y comparada con las peticiones de red reales |
| 2 | Aviso legal o términos, si corresponde | Titular correcto. El texto definitivo no lo decide el agente |
| 3 ⛔ | Cookies y analítica no esenciales solo tras aceptar | Sesión limpia: nada se carga antes |
| 4 ⛔ | Sin secretos en lo que llega al navegador | Buscar en el código **construido** y en el historial de Git |
| 5 ⛔ | HTTPS sin contenido mixto y cabeceras de seguridad (CSP) | `curl -sI` y consola |
| 6 | Título y descripción propios | Código de cada página |
| 7 | Imagen al compartir (1200 × 630) | Vista previa real en una app de mensajería |
| 8 | Favicon e icono de pantalla de inicio | Sin 404 en la red |
| 9 | `robots.txt` y `sitemap.xml` coherentes, o `noindex` a propósito | Abrirlos |
| 10 | Texto alternativo útil; decorativas vacías | Validador y repaso |
| 11 | Imágenes al tamaño real y comprimidas | Peso por página |
| 12 | Carga en móvil medida | Lighthouse, con el dato apuntado |
| 13 ⛔ | Contraste 4,5:1 en texto normal | axe y repaso a mano de texto sobre color o foto |
| 14 ⛔ | Recorrido completo en móvil, sin desbordar | Emulado y, si se puede, iPhone real |
| 15 | Una acción principal clara | Alguien ajeno la dice en 5 segundos |
| 16 | 404 propia con código 404 | URL inventada |
| 17 | Sin enlaces rotos | Rastreo |
| 18 | Formularios: vacío, mal y bien; no se pierde lo escrito | Los tres caminos |
| 19 | Protección contra abuso en formularios públicos | Medida activa y envío legítimo correcto |
| 20 | Errores visibles para quien mantiene la app, sin datos personales | Provocar uno |

## Si hay servidor, cuentas o base de datos
- ⛔ RLS activa y probada con dos usuarios: cada uno ve solo lo suyo. Clave de servicio jamás en el navegador.
- ⛔ Identidad, permisos y datos se validan en el servidor; consultas parametrizadas; contenido ajeno saneado.
- ⛔ Lo que no puede ocurrir dos veces se garantiza en **una operación atómica** de la base, no con comprobar y luego escribir.
- Límites de peticiones en acceso, formularios e IA; tope de gasto en APIs de pago.
- Subidas limitadas por tipo y tamaño; webhooks con firma e idempotentes; CORS cerrado.
- Sin una consulta por elemento de lista. Lo lento, en segundo plano.
- Copias con restauración probada y vuelta atrás ensayada. Verificación en dos pasos en GitHub, hosting y dominio.
- Usuario nuevo: errores en lenguaje llano, nunca el texto crudo.

## Si se procesan archivos del usuario en el navegador
- ⛔ Comprobar en la pestaña de red que **no sale ningún dato**; reforzarlo con `connect-src` en la CSP.
- Tratar el archivo como no fiable: límites de tamaño y de descompresión, y pintar su texto como texto, nunca como HTML.
- Probar archivo vacío, enorme, equivocado y a medias.

## Cierre
Tabla de estados y lista corta de lo que bloquea. Esto es una primera pasada: con pagos o datos sensibles hace falta una auditoría profesional.

