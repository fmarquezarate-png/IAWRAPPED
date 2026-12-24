import { ErrorDeImportacion } from './errores.js';
import { MAXIMO, abrirZip, leerTexto } from './zip.js';
import { desdeClaude, esDeClaude } from './claude.js';

const base = (ruta) => ruta.split('/').pop();

function interpretar(texto) {
  let datos;
  try { datos = JSON.parse(texto.replace(/^\uFEFF/, '')); } catch {
    throw new ErrorDeImportacion('El archivo está incompleto o dañado. Vuelve a descargarlo.');
  }
  if (Array.isArray(datos?.data_files)) {
    throw new ErrorDeImportacion('Este archivo es la lista de descargas de Claude, no tus chats. Ábrelo, descarga el que se llama conversations-000.zip y elige ese.');
  }
  if (Array.isArray(datos) && datos.some((c) => c?.mapping)) {
    throw new ErrorDeImportacion('Es una exportación de ChatGPT. Todavía no la sabemos leer; de momento funciona la de Claude.');
  }
  if (Array.isArray(datos) && !datos.length) throw new ErrorDeImportacion('El archivo no tiene ninguna conversación.');
  if (!esDeClaude(datos)) throw new ErrorDeImportacion('No reconocemos este archivo. Elige el ZIP de conversaciones de Claude.');
  return desdeClaude(datos);
}

/** Un archivo → conversaciones en formato común. */
export async function leer(archivo) {
  if (!archivo.size) throw new ErrorDeImportacion('El archivo está vacío. Vuelve a descargarlo.');
  if (/\.json$/i.test(archivo.name)) {
    if (archivo.size > MAXIMO) throw new ErrorDeImportacion('El archivo es demasiado grande para leerlo aquí. Prueba en un ordenador.');
    return interpretar(await archivo.text());
  }
  if (!/\.zip$/i.test(archivo.name)) throw new ErrorDeImportacion('Elige el ZIP tal como lo descargaste, sin abrirlo.');
  const chats = (await abrirZip(archivo)).filter((e) => /^conversations([-_]?\d+)?\.json$/i.test(base(e.nombre)));
  if (!chats.length) throw new ErrorDeImportacion('En este ZIP no están tus chats. El de Claude se llama conversations-000.zip. Las sesiones de Claude Code todavía no las sabemos leer.');
  const todas = [];
  for (const e of chats) todas.push(...interpretar(await leerTexto(archivo, e)));
  return todas;
}

/** Junta las conversaciones de varios archivos, sin repetidas. */
export function unir(listas) {
  const porId = new Map();
  for (const lista of listas) for (const c of lista) porId.set(c.id, c);
  return [...porId.values()];
}
