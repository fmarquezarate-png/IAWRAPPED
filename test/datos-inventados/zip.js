import { deflateRawSync } from 'node:zlib';

/** ZIP mínimo para pruebas: [[nombre, texto, sinComprimir?], …]. `mentira` falsea el tamaño declarado. */
export function zip(archivos, { mentira, zip64 } = {}) {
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
    const extra = Buffer.alloc(zip64 ? 28 : 0);
    if (zip64) {
      extra.writeUInt16LE(1, 0); extra.writeUInt16LE(24, 2);
      [tam, c.length, en].forEach((v, i) => extra.writeBigUInt64LE(BigInt(v), 4 + i * 8));
      [20, 24, 42].forEach((p) => d.writeUInt32LE(0xffffffff, p));
      d.writeUInt16LE(28, 30);
    }
    central.push(d, n, extra);
    en += 30 + n.length + c.length;
  }
  const cd = Buffer.concat(central);
  const f = Buffer.alloc(22);
  f.writeUInt32LE(0x06054b50, 0); f.writeUInt16LE(archivos.length, 8); f.writeUInt16LE(archivos.length, 10); f.writeUInt32LE(cd.length, 12); f.writeUInt32LE(en, 16);
  if (!zip64) return Buffer.concat([...locales, cd, f]);
  const g = Buffer.alloc(56);
  g.writeUInt32LE(0x06064b50, 0); g.writeBigUInt64LE(BigInt(cd.length), 40); g.writeBigUInt64LE(BigInt(en), 48);
  const l = Buffer.alloc(20);
  l.writeUInt32LE(0x07064b50, 0); l.writeBigUInt64LE(BigInt(en + cd.length), 8);
  f.writeUInt16LE(0xffff, 8); f.writeUInt16LE(0xffff, 10); f.writeUInt32LE(0xffffffff, 12); f.writeUInt32LE(0xffffffff, 16);
  return Buffer.concat([...locales, cd, g, l, f]);
}
