// Misma forma que las sesiones de Claude Code en el ordenador, con contenido inventado.
let n = 0;
export const suceso = (content, mas = {}) => ({ type: 'user', uuid: `u${++n}`, sessionId: 's1', timestamp: '2026-04-02T10:00:00Z', entrypoint: 'claude-vscode', origin: { kind: 'human' }, message: { role: 'user', content }, ...mas });
const t = (text) => ({ type: 'text', text });
const repetido = suceso([t('<ide_opened_file>RELLENO</ide_opened_file>'), t('Arregla el botón, por favor')]);
export const SESION = [
  { type: 'mode', mode: 'x' },
  repetido,
  { type: 'assistant', uuid: 'a1', sessionId: 's1', timestamp: '2026-04-02T10:00:05Z', message: { role: 'assistant', content: [t('hecho, "user"')] } },
  suceso([{ type: 'tool_result', content: 'RELLENO' }], { origin: undefined, toolUseResult: {} }),
  suceso([t('RELLENO')], { isMeta: true, origin: undefined }),
  suceso('RELLENO', { isCompactSummary: true, origin: undefined }),
  suceso('<task-notification>RELLENO</task-notification>', { origin: { kind: 'task-notification' } }),
  suceso('<command-name>/clear</command-name>', { origin: undefined }),
  suceso([t('[Request interrupted by user]')], { origin: undefined }),
  suceso([t('Mira esto <pasted_content id="1">RELLENO</pasted_content>')]),
  suceso([{ type: 'image' }]),
];
export const jsonl = (sucesos) => sucesos.map((s) => JSON.stringify(s)).join('\n');
export const ARCHIVOS = [
  ['.claude/.credentials.json', 'NO SE LEE'],
  ['.claude/history.jsonl', '{}'],
  ['.claude/projects/c--Users-X/s1.jsonl', `${jsonl(SESION)}\n{"type":"user","a medias`],
  ['.claude/projects/c--Users-X/s2.jsonl', jsonl([repetido, suceso('Otra sesión', { sessionId: 's2' })])],
  ['.claude/projects/c--Users-X/s1/subagents/a.jsonl', jsonl([suceso('RELLENO')])],
];
