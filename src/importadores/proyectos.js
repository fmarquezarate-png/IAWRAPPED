// Archivo de herramientas/proyectos.mjs: cambios guardados por proyecto y día. No son mensajes y no se suman a ellos.
import { ErrorDeImportacion } from './errores.js';

export const esDeProyectos = (datos) => datos?.formato === 'ia-wrapped-proyectos';

export function desdeProyectos({ proyectos }) {
  const buenos = (Array.isArray(proyectos) ? proyectos.slice(0, 500) : []).flatMap((p) => {
    if (typeof p?.nombre !== 'string' || !p.nombre.trim() || typeof p.dias !== 'object') return [];
    const dias = Object.entries(p.dias ?? {}).filter(([d, n]) => /^\d{4}-\d\d-\d\d$/.test(d) && Number.isInteger(n) && n > 0 && n < 1e6);
    return dias.length ? [{ nombre: p.nombre.trim().slice(0, 40), dias }] : [];
  });
  if (!buenos.length) throw new ErrorDeImportacion('El archivo de proyectos está vacío o dañado.');
  return buenos;
}
