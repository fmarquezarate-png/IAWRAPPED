// Comprueba que public/comprobador.html describe la forma sin enseñar nada del contenido. Datos inventados.
import { createRequire } from 'node:module';
import { deflateRawSync } from 'node:zlib';
import { preview } from 'vite';

const { chromium } = createRequire(import.meta.url)('playwright');
function zip(archivos) {
  const locales = [], central = []; let en = 0;
  for (const [nombre, texto, guardar] of archivos) {
    const n = Buffer.from(nombre), crudo = Buffer.from(texto), c = guardar ? crudo : deflateRawSync(crudo);
    const l = Buffer.alloc(30); l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(guardar ? 0 : 8, 8); l.writeUInt32LE(c.length, 18); l.writeUInt32LE(crudo.length, 22); l.writeUInt16LE(n.length, 26);
    const d = Buffer.alloc(46); d.writeUInt32LE(0x02014b50, 0); d.writeUInt16LE(guardar ? 0 : 8, 10); d.writeUInt32LE(c.length, 20); d.writeUInt32LE(crudo.length, 24); d.writeUInt16LE(n.length, 28); d.writeUInt32LE(en, 42);
    locales.push(l, n, c); central.push(d, n); en += 30 + n.length + c.length;
  }
  const cd = Buffer.concat(central), f = Buffer.alloc(22);
  f.writeUInt32LE(0x06054b50, 0); f.writeUInt16LE(archivos.length, 8); f.writeUInt16LE(archivos.length, 10); f.writeUInt32LE(cd.length, 12); f.writeUInt32LE(en, 16);
  return Buffer.concat([...locales, cd, f]);
}
const S = 'SECRETO';
const chats = [{
  title: `${S} título ñ`, create_time: 1767225600.5, mapping: { 'aaaaaaaa-1111-2222-3333-bbbbbbbbbbbb': { message: { author: { role: 'user', name: S }, content: { content_type: 'text', parts: [`${S} mensaje`] } } }, [`${S}@correo.es`]: { message: null } },
}, { title: '', create_time: 1, otro: true, type: S, input: { [`${S}clave`]: S }, chat_messages: [{ sender: 'human', created_at: '2026-01-01T10:00:00.000Z' }] }];
const bueno = zip([['conversations-000.json', JSON.stringify(chats)], ['conversations-001.json', '[]'], ['users.json', JSON.stringify([{ email_address: `${S}@x.es` }]), true], [`${S}.json`, '{"a":1}'], [`fotos/${S}.png`, 'x']]);

const servidor = await preview({ preview: { port: 4197, strictPort: true } });
const url = 'http://localhost:4197/';
const navegador = await chromium.launch();
const p = await navegador.newPage({ viewport: { width: 360, height: 740 } });
const fallos = [], ok = (c, q) => { if (!c) fallos.push(q); };
p.on('pageerror', (e) => fallos.push(e.message));
p.on('console', (m) => { if (m.type() === 'error') fallos.push(`consola: ${m.text()}`); });
p.on('request', (r) => { if (!r.url().startsWith(url) || r.method() !== 'GET') fallos.push(`petición: ${r.url()}`); });
await p.goto(`${url}comprobador.html`);
// Las cabeceras tienen que cortar cualquier envío, aunque alguien lo programara por error.
ok(await p.evaluate(() => new Promise((si) => { addEventListener('securitypolicyviolation', () => si(true), { once: true }); fetch('/').then(() => si(false), () => {}); })), 'la página puede enviar datos');
fallos.splice(0, fallos.length, ...fallos.filter((f) => !/connect-src|Refused to connect|Connecting to/.test(f)));
const probar = async (name, buffer) => {
  await p.setInputFiles('#archivo', { name, mimeType: '', buffer });
  await p.waitForFunction(() => !/Leyendo/.test(document.getElementById('estado').textContent));
  return { estado: await p.textContent('#estado'), texto: await p.isVisible('#salida') ? await p.textContent('#texto') : '' };
};
const { texto } = await probar('x.zip', bueno);
for (const t of ['title: texto', 'role: "user"', 'sender: "human"', 'fecha ISO', 'número con decimales', '<clave variable>', 'users.json', 'otro.json', '1 png', 'lista de 2', 'otro: sí/no (a veces)', 'type: otro valor']) ok(texto.includes(t), `falta «${t}»`);
ok(!texto.includes(S) && !texto.includes('correo') && !/2026|17672/.test(texto), 'ENSEÑA CONTENIDO');
ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'se sale a lo ancho');
await p.screenshot({ path: process.argv[2] ?? '/dev/null', type: 'png', fullPage: true });
ok((await probar('conversations.json', Buffer.from(JSON.stringify(chats)))).texto.includes('title: texto'), 'no lee un JSON suelto');
for (const [n, b] of [['roto.zip', Buffer.from('nada')], ['cortado.zip', bueno.subarray(0, 200)], ['sin.zip', zip([['a.txt', 'x']])]]) {
  const r = await probar(n, b); ok(!r.texto && r.estado && r.estado !== 'Listo.', `${n}: no avisa`);
}
ok((await probar('conversations.json', Buffer.from(`{${S}`))).texto.includes('no es un JSON válido'), 'JSON roto sin aviso');
await navegador.close();
await servidor.close();
console.log(texto); console.log(fallos.length ? fallos.join('\n') : 'SIN ERRORES'); process.exit(fallos.length ? 1 : 0);
