# Qué se importa y qué se puede calcular

## Cómo se pide el archivo
| IA | Camino | Llega | Estado |
|---|---|---|---|
| ChatGPT | Ajustes → Controles de datos → Exportar datos | Aviso por correo o SMS; **hasta 7 días**. El enlace **caduca a las 24 h** y se abre con la misma cuenta. ZIP con las conversaciones en JSON | Plazos y contenido: [ayuda de OpenAI](https://help.openai.com/en/articles/7260999-how-do-i-export-my-chatgpt-history-and-data). Los nombres del menú pueden variar |
| Claude | Ajustes → Privacidad → Exportar datos | Correo con un JSON que **lista varias descargas** (caducan a las 24 h). Los chats están en `conversations-000.zip`, dentro de `conversations.json` | **Contrastado** con una exportación real el 24/12/2026 |
| Gemini | Google Takeout → Mi actividad → Gemini, en formato JSON | ZIP con un registro de actividad | Segunda versión. [Ayuda de Google](https://support.google.com/gemini/answer/16920332) |

**Pendiente antes de programar:** confirmar los campos exactos con una exportación real de cada una. No se dan por buenos de memoria. Para verlos sin exponer los chats: la página `/comprobador` (`public/comprobador.html`), que solo enseña nombres de campos y tipos.

### Claude: qué campos se usan
De cada conversación, `uuid`, `name` y `chat_messages`. De cada mensaje, `sender` (`human` o `assistant`), `created_at` y los bloques de `content` con `type: "text"` (o `text`, si no hay bloques). Se descartan los bloques con `hidden` o `injection_source`: los añade la aplicación. Los adjuntos no cuentan como palabras escritas.

**Claude Code:** `claude_code_cloud-000.zip` solo trae las tareas programadas y sus ejecuciones, no las sesiones (visto en una exportación real el 24/12/2026). No sirve para el resumen.

Las conversaciones están en el ordenador, también las de la extensión de VS Code: `.claude/projects/<carpeta>/<sesión>.jsonl` (contrastado con una copia real el 24/12/2026). Por defecto se borran a los 30 días. De cada línea con `type: "user"` se usan `uuid`, `sessionId`, `timestamp` y `message.content`. Fuera: resultados de herramientas, `isMeta`, `isSidechain`, `isCompactSummary`, `origin` que no sea `human`, subagentes, órdenes y texto pegado. Del ZIP no se abre nada más: puede llevar credenciales.

**ChatGPT:** pendiente de ver su formato real.

## Formato común
Cada importador entrega conversaciones con: IA de origen, título, fecha, y mensajes con quién habla, cuándo, texto y modelo (si consta). Todo lo demás se descarta.

## Qué sale de ahí
| Dato | Fiabilidad |
|---|---|
| Conversaciones, mensajes y palabras que escribiste | Medido |
| Días activos, racha más larga, mes y día récord | Medido, en la hora de tu aparato |
| Hora favorita y reparto día/noche | Medido |
| Conversación más larga y primera del año | Medido; el título solo se ve en pantalla, no en la imagen por defecto |
| Reparto entre IA | Medido, si importas más de una |
| Modelo más usado | Solo si el archivo lo trae |
| Veces que diste las gracias o pediste algo por favor | Medido por palabras |
| Temas principales | **Aproximado**, por palabras |
| Tu «personalidad» con la IA | Juego con reglas visibles, no un diagnóstico |

**No se muestra:** horas de uso (el archivo no las mide), porcentajes frente a otras personas (no tenemos esos datos) ni consumo de agua o energía (sería inventado).

**Límites:** no aparecen los chats borrados o temporales. «Tu año» va del 1 de enero al día en que pediste el archivo, y se indica.
