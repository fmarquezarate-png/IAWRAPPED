// Sesiones que Claude Code guarda en el ordenador: .claude/projects/<carpeta>/<sesión>.jsonl, una línea por suceso.
// Formato visto en una copia real de la extensión de VS Code el 24/12/2026.
// Solo se recogen los mensajes de la persona; el resumen no usa los de la IA. La carpeta se ignora: su nombre lleva rutas personales.

export const esSesion = (ruta) => /\.jsonl$/i.test(ruta) && !/(^|[\\/])(subagents[\\/]|history\.jsonl$)/i.test(ruta);

// Lo que añade la aplicación alrededor de lo escrito: avisos, archivo abierto, texto pegado, órdenes.
const ANADIDO = /<(ide_[a-z_]+|system-reminder|pasted_content|task-notification|command-[a-z]+|local-command-[a-z]+)\b[^>]*>[\s\S]*?<\/\1>/g;

function deLaPersona(d) {
  if (d?.type !== 'user' || d.isMeta || d.isSidechain || d.isCompactSummary || d.toolUseResult) return null;
  if (d.origin?.kind && d.origin.kind !== 'human') return null;
  const contenido = d.message?.content;
  const bloques = typeof contenido === 'string' ? [{ type: 'text', text: contenido }] : contenido;
  if (!Array.isArray(bloques) || bloques.some((b) => b?.type === 'tool_result')) return null;
  const texto = bloques.filter((b) => b?.type === 'text' && typeof b.text === 'string').map((b) => b.text.replace(ANADIDO, '').trim()).filter(Boolean).join('\n');
  if (/^\[Request interrupted/.test(texto) || (!texto && !bloques.some((b) => b?.type === 'image'))) return null;
  const fecha = new Date(d.timestamp);
  return Number.isNaN(fecha.getTime()) ? null : { de: 'persona', fecha, texto };
}

/** Va sumando sesiones. Al retomar una, Claude Code puede copiar sus mensajes a otro archivo: cada uno cuenta una vez. */
export function lectorDeSesiones() {
  const vistos = new Set();
  const porSesion = new Map();
  return {
    leer(texto) {
      for (let i = 0; i < texto.length;) {
        let j = texto.indexOf('\n', i);
        if (j < 0) j = texto.length;
        const linea = texto.slice(i, j);
        i = j + 1;
        if (!linea.includes('"user"')) continue;
        let d;
        try { d = JSON.parse(linea); } catch { continue; } // la última línea puede estar a medias
        const m = deLaPersona(d);
        if (!m || vistos.has(d.uuid)) continue;
        vistos.add(d.uuid);
        const id = `claude-code:${d.sessionId}`;
        if (!porSesion.has(id)) porSesion.set(id, { id, ia: 'Claude Code', titulo: '', mensajes: [] });
        porSesion.get(id).mensajes.push(m);
      }
    },
    conversaciones: () => [...porSesion.values()],
  };
}
