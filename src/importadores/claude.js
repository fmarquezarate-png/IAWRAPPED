// Exportación de Claude: conversations.json. Campos vistos en una exportación real el 24/12/2026.
const QUIEN = { human: 'persona', assistant: 'ia' };

export const esDeClaude = (datos) => Array.isArray(datos) && datos.some((c) => Array.isArray(c?.chat_messages));

function textoDe(m) {
  const bloques = Array.isArray(m.content) ? m.content.filter((b) => b?.type === 'text' && typeof b.text === 'string') : [];
  // Lo oculto o inyectado lo añade la aplicación, no lo escribe la persona.
  if (bloques.length) return bloques.filter((b) => !b.hidden && !b.injection_source).map((b) => b.text).join('\n');
  return typeof m.text === 'string' ? m.text : '';
}

export function desdeClaude(datos) {
  return datos.filter((c) => Array.isArray(c?.chat_messages)).map((c) => ({
    id: `claude:${c.uuid}`,
    ia: 'Claude',
    titulo: typeof c.name === 'string' ? c.name : '',
    mensajes: c.chat_messages
      .map((m) => ({ de: QUIEN[m?.sender], fecha: new Date(m?.created_at), texto: m?.sender === 'human' ? textoDe(m) : '' }))
      .filter((m) => m.de && !Number.isNaN(m.fecha.getTime())),
  }));
}
