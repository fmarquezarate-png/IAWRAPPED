import { ErrorDeImportacion } from './errores.js';
import { MAXIMO, abrirZip, leerTexto } from './zip.js';
import { desdeClaude, esDeClaude } from './claude.js';
import { esSesion, lectorDeSesiones } from './claudeCode.js';
import { desdeProyectos, esDeProyectos } from './proyectos.js';

const base = (ruta) => ruta.split('/').pop();

function interpretar(texto) {
  let datos;
  try { datos = JSON.parse(texto.replace(/^\uFEFF/, '')); } catch {
    throw new ErrorDeImportacion('El archivo está incompleto o dañado. Vuelve a descargarlo.');
  }
  if (esDeProyectos(datos)) return { conversaciones: [], proyectos: desdeProyectos(datos) };
  if (Array.isArray(datos?.data_files)) {
    throw new ErrorDeImportacion('Este archivo es la lista de descargas de Claude, no tus chats. Ábrelo, descarga el que se llama conversations-000.zip y elige ese.');
  }
  if (Array.isArray(datos) && datos.some((c) => c?.mapping)) {
    throw new ErrorDeImportacion('Es una exportación de ChatGPT. Todavía no la sabemos leer; de momento funciona la de Claude.');
  }
  if (Array.isArray(datos) && !datos.length) throw new ErrorDeImportacion('El archivo no tiene ninguna conversación.');
  if (!esDeClaude(datos)) throw new ErrorDeImportacion('No reconocemos este archivo. Elige el ZIP de conversaciones de Claude.');
  return { conversaciones: desdeClaude(datos), proyectos: [] };
}

/** Un archivo → { conversaciones, proyectos } en formato común. */
export async function leer(archivo) {
  if (!archivo.size) throw new ErrorDeImportacion('El archivo está vacío. Vuelve a descargarlo.');
  if (/\.json$/i.test(archivo.name)) {
    if (archivo.size > MAXIMO) throw new ErrorDeImportacion('El archivo es demasiado grande para leerlo aquí. Prueba en un ordenador.');
    return interpretar(await archivo.text());
  }
  if (!/\.zip$/i.test(archivo.name)) throw new ErrorDeImportacion('Elige el ZIP tal como lo descargaste, sin abrirlo.');
  const entradas = await abrirZip(archivo);
  const chats = entradas.filter((e) => /^conversations([-_]?\d+)?\.json$/i.test(base(e.nombre)));
  // Del resto del ZIP no se abre nada: una copia de la carpeta .claude puede llevar credenciales.
  const sesiones = entradas.filter((e) => esSesion(e.nombre));
  if (!chats.length && !sesiones.length) throw new ErrorDeImportacion('En este ZIP no están tus chats. El de Claude se llama conversations-000.zip. El de Claude Code tiene que llevar la carpeta «projects» de tu ordenador.');
  const partes = [];
  const lector = lectorDeSesiones();
  for (const e of sesiones) lector.leer(await leerTexto(archivo, e));
  partes.push({ conversaciones: lector.conversaciones(), proyectos: [] });
  for (const e of chats) partes.push(interpretar(await leerTexto(archivo, e)));
  return unir(partes);
}

/** Junta lo leído de varios archivos, sin repetidos. */
export function unir(partes) {
  const porId = new Map();
  const porNombre = new Map();
  for (const { conversaciones, proyectos } of partes) {
    for (const c of conversaciones) porId.set(c.id, c);
    for (const p of proyectos) porNombre.set(p.nombre, p);
  }
  return { conversaciones: [...porId.values()], proyectos: [...porNombre.values()] };
}
