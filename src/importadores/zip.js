import { ErrorDeImportacion } from './errores.js';

export const MAXIMO = 400e6; // bytes ya descomprimidos, por archivo
const FIN = 0x06054b50;
const ENTRADA = 0x02014b50;
const demasiado = () => new ErrorDeImportacion('El archivo es demasiado grande para leerlo aquí. Prueba en un ordenador.');
const roto = () => new ErrorDeImportacion('El ZIP está incompleto o dañado. Vuelve a descargarlo.');

/** Lista de archivos de un ZIP, sin descomprimir nada. */
export async function abrirZip(archivo) {
  const cola = new DataView(await archivo.slice(Math.max(0, archivo.size - 65557)).arrayBuffer());
  let e = cola.byteLength - 22;
  while (e >= 0 && cola.getUint32(e, true) !== FIN) e -= 1;
  if (e < 0) throw roto();
  const cuantos = cola.getUint16(e + 10, true);
  const largo = cola.getUint32(e + 12, true);
  const inicio = cola.getUint32(e + 16, true);
  if (inicio === 0xffffffff || cuantos === 0xffff) throw demasiado();
  const bytes = await archivo.slice(inicio, inicio + largo).arrayBuffer();
  if (bytes.byteLength < largo) throw roto();
  const d = new DataView(bytes);
  const entradas = [];
  for (let p = 0; p + 46 <= largo && d.getUint32(p, true) === ENTRADA;) {
    const n = d.getUint16(p + 28, true);
    if (p + 46 + n > largo) throw roto();
    entradas.push({
      nombre: new TextDecoder().decode(new Uint8Array(bytes, p + 46, n)),
      metodo: d.getUint16(p + 10, true),
      comprimido: d.getUint32(p + 20, true),
      tam: d.getUint32(p + 24, true),
      en: d.getUint32(p + 42, true),
    });
    p += 46 + n + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
  }
  return entradas;
}

export async function leerTexto(archivo, entrada, maximo = MAXIMO) {
  if (entrada.tam > maximo) throw demasiado();
  const cabecera = await archivo.slice(entrada.en, entrada.en + 30).arrayBuffer();
  if (cabecera.byteLength < 30) throw roto();
  const c = new DataView(cabecera);
  const desde = entrada.en + 30 + c.getUint16(26, true) + c.getUint16(28, true);
  const trozo = archivo.slice(desde, desde + entrada.comprimido);
  if (entrada.metodo === 0) return trozo.text();
  if (entrada.metodo !== 8) throw roto();
  const lector = trozo.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  const letras = new TextDecoder();
  let texto = '';
  let total = 0;
  for (;;) {
    let parte;
    try { parte = await lector.read(); } catch { throw roto(); }
    if (parte.done) return texto + letras.decode();
    // Se cuenta lo descomprimido de verdad: un ZIP puede mentir sobre su tamaño.
    total += parte.value.length;
    if (total > maximo) { lector.cancel().catch(() => {}); throw demasiado(); }
    texto += letras.decode(parte.value, { stream: true });
  }
}
