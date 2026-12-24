// Misma forma que una exportación real de Claude, con contenido inventado.
let n = 0;
const id = () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`;
const texto = (t, mas = {}) => ({ type: 'text', text: t, start_timestamp: null, stop_timestamp: null, flags: null, citations: [], ...mas });
export const mensaje = (sender, created_at, content, text = '') => ({ uuid: id(), text, content, sender, created_at, updated_at: created_at, attachments: [], files: [], parent_message_uuid: id() });
export const chat = (name, chat_messages) => ({ uuid: id(), name, summary: '', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z', account: { uuid: id() }, chat_messages });
export { texto };

export const EXPORTACION = [
  chat('Receta de lentejas', [
    mensaje('human', '2026-03-02T12:00:00.123456Z', [texto('Dame una receta, por favor'), texto('RELLENO DE LA APP', { injection_source: 'x' }), texto('OCULTO', { hidden: true })], 'todo junto'),
    mensaje('assistant', '2026-03-02T12:00:09Z', [texto('Aquí tienes una respuesta larguísima')]),
    mensaje('human', '2026-03-02T12:05:00Z', [], 'gracias'),
  ]),
  chat('', [mensaje('human', '2025-12-01T12:00:00+01:00', [texto('<img src=x onerror=alert(1)> hola')])]),
  chat('Viaje a Lisboa', [mensaje('human', '2026-05-10T09:00:00Z', [{ type: 'image', file_uuid: id() }]), mensaje('human', 'fecha rota', [texto('no cuenta')]), null]),
];
