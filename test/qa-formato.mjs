// Comprueba que public/comprobador.html describe la forma sin enseñar nada del contenido. Datos inventados.
import { createRequire } from 'node:module';
import { zip } from './datos-inventados/zip.js';
import { preview } from 'vite';

const { chromium } = createRequire(import.meta.url)('playwright');
const S = 'SECRETO';
const chats = [{
  title: `${S} título ñ`, create_time: 1767225600.5, mapping: { 'aaaaaaaa-1111-2222-3333-bbbbbbbbbbbb': { message: { author: { role: 'user', name: S }, content: { content_type: 'text', parts: [`${S} mensaje`] } } }, [`${S}@correo.es`]: { message: null } },
}, { title: '', create_time: 1, otro: true, type: S, input: { [`${S}clave`]: S }, chat_messages: [{ sender: 'human', created_at: '2026-01-01T10:00:00.000Z' }] }];
const bueno = zip([['conversations-000.json', JSON.stringify(chats, null, 2)], ['conversations-001.json', '[]'], ['users.json', JSON.stringify([{ email_address: `${S}@x.es` }]), true], [`${S}.json`, '{"a":1}'], [`fotos/${S}.png`, 'x']]);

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
for (const t of ['title: texto', 'role: "user"', 'sender: "human"', 'fecha ISO', 'número con decimales', '<clave variable>', 'users.json', '<nombre>.json', '1 png', 'lista, 2 elementos', 'otro: sí/no (a veces)', 'type: otro valor']) ok(texto.includes(t), `falta «${t}»`);
ok(!texto.includes(S) && !texto.includes('correo') && !/2026|17672/.test(texto), 'ENSEÑA CONTENIDO');
ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'se sale a lo ancho');
await p.screenshot({ path: process.argv[2] ?? '/dev/null', type: 'png', fullPage: true });
ok((await probar('conversations.json', Buffer.from(JSON.stringify(chats)))).texto.includes('title: texto'), 'no lee un JSON suelto');
for (const [n, b] of [['roto.zip', Buffer.from('nada')], ['cortado.zip', bueno.subarray(0, 200)], ['sin.zip', zip([['a.txt', 'x']])]]) {
  const r = await probar(n, b); ok(!r.texto && r.estado && r.estado !== 'Listo.', `${n}: no avisa`);
}
ok((await probar('conversations.json', Buffer.from(`{${S}`))).texto.includes('no se pueden leer'), 'JSON roto sin aviso');
// Claude Code: JSON por líneas, ZIP64, letras partidas entre trozos y comillas escapadas.
const linea = (i) => JSON.stringify({ type: 'user', uuid: 'aaaaaaaa-1111-2222-3333-bbbbbbbbbbbb', timestamp: '2026-01-01T10:00:00Z', message: { role: 'user', content: `${S} "ñ€😀\\\\ ${i} `.repeat(300) }, toolUseResult: { [S]: 1 }, [S + i]: [1.5, null, true, {}] });
const jsonl = Array.from({ length: 400 }, (_, i) => linea(i)).join('\n');
const r64 = (await probar('claude_code_cloud-000.zip', zip([[`sessions/session_${S}/events.jsonl`, jsonl], [`sessions/${S}/events.jsonl`, linea(1)]], { zip64: true }))).texto;
for (const q of ['sessions/<nombre>/events.jsonl · 2 archivos', '401 objetos, uno por línea', 'role: "user"', 'timestamp: fecha ISO', 'content: texto', 'número con decimales | null | sí/no | objeto']) ok(r64.includes(q), `Claude Code: falta «${q}»`);
ok(!r64.includes(S), 'Claude Code: ENSEÑA CONTENIDO');
// Más de 500 MB descomprimidos, que antes no cabían.
const uno = Buffer.from(JSON.stringify({ a: 'x'.repeat(1e7), sender: 'human' }));
const grande = Buffer.concat([Buffer.from('['), uno, ...Array(54).fill([Buffer.from(','), uno]).flat(), Buffer.from(']')]);
const t0 = Date.now();
const rg = (await probar('conversations-000.zip', zip([['conversations.json', grande]]))).texto;
ok(rg.includes('lista, 55 elementos') && rg.includes('sender: "human"'), 'no lee un archivo enorme');
console.log(`${Math.round(grande.length / 1e6)} MB en ${Date.now() - t0} ms`);
await navegador.close();
await servidor.close();
console.log(texto); console.log(fallos.length ? fallos.join('\n') : 'SIN ERRORES'); process.exit(fallos.length ? 1 : 0);
