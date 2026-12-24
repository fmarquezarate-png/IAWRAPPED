// Resume el historial de Git de varios proyectos en un archivo para IA Wrapped: nombre, día y cuántos cambios. Nada más.
// Uso: node herramientas/proyectos.mjs salida.json carpeta1 "carpeta2=Nombre bonito" …
// La salida lleva nombres de proyectos reales: no se sube a este repositorio.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';

const [salida, ...carpetas] = process.argv.slice(2);
if (!salida || !carpetas.length) { console.error('Uso: node herramientas/proyectos.mjs salida.json carpeta1 "carpeta2=Nombre" …'); process.exit(1); }

const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', maxBuffer: 1e9 });
const proyectos = [];
for (const c of carpetas) {
  const [dir, nombre = basename(resolve(dir))] = c.split('=');
  if (git(dir, 'rev-parse', '--is-shallow-repository').trim() === 'true') console.error(`Aviso: ${dir} tiene el historial recortado; faltarán cambios.`);
  const vistos = new Set();
  const dias = {};
  for (const linea of git(dir, 'log', '--all', '--no-merges', '--date=format-local:%Y-%m-%d', '--format=%ad%x1f%an%x1f%at%x1f%s').split('\n')) {
    const [dia, autor, cuando, asunto] = linea.split('\x1f');
    // Fuera: robots, fusiones de GitHub y copias del mismo cambio en otra rama.
    if (!dia || /\[bot\]$/.test(autor) || /\(#\d+\)$|^Merge /.test(asunto) || vistos.has(cuando + asunto)) continue;
    vistos.add(cuando + asunto);
    dias[dia] = (dias[dia] ?? 0) + 1;
  }
  if (Object.keys(dias).length) proyectos.push({ nombre, dias });
}
writeFileSync(salida, JSON.stringify({ formato: 'ia-wrapped-proyectos', version: 1, ia: 'Claude Code', proyectos }));
console.log(`${proyectos.length} proyectos en ${salida}`);
