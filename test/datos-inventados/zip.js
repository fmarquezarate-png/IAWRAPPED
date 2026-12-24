import { deflateRawSync } from 'node:zlib';

/** ZIP mínimo para pruebas: [[nombre, texto, sinComprimir?], …]. `mentira` falsea el tamaño declarado. */
export function zip(archivos, { mentira } = {}) {
  const locales = [];
  const central = [];
  let en = 0;
  for (const [nombre, texto, tal] of archivos) {
    const n = Buffer.from(nombre);
    const crudo = Buffer.from(texto);
    const c = tal ? crudo : deflateRawSync(crudo);
    const metodo = tal ? 0 : 8;
    const tam = mentira ?? crudo.length;
    const l = Buffer.alloc(30);
    l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(metodo, 8); l.writeUInt32LE(c.length, 18); l.writeUInt32LE(tam, 22); l.writeUInt16LE(n.length, 26);
    const d = Buffer.alloc(46);
    d.writeUInt32LE(0x02014b50, 0); d.writeUInt16LE(metodo, 10); d.writeUInt32LE(c.length, 20); d.writeUInt32LE(tam, 24); d.writeUInt16LE(n.length, 28); d.writeUInt32LE(en, 42);
    locales.push(l, n, c);
    central.push(d, n);
    en += 30 + n.length + c.length;
  }
  const cd = Buffer.concat(central);
  const f = Buffer.alloc(22);
  f.writeUInt32LE(0x06054b50, 0); f.writeUInt16LE(archivos.length, 8); f.writeUInt16LE(archivos.length, 10); f.writeUInt32LE(cd.length, 12); f.writeUInt32LE(en, 16);
  return Buffer.concat([...locales, cd, f]);
}
