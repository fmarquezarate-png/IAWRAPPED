// Prueba en navegador de la construcción (dist/). Necesita Playwright instalado en el sistema.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { preview } from 'vite';
import { zip } from './datos-inventados/zip.js';
import { EXPORTACION, chat, mensaje, texto } from './datos-inventados/claude.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const servidor = await preview({ preview: { port: 4199, strictPort: true } });
const url = 'http://localhost:4199/';
const navegador = await chromium.launch();
const fallos = [];
const ok = (cond, que) => { if (!cond) fallos.push(que); };

async function abrir(opciones, ancla = '', enInicio = false) {
  const contexto = await navegador.newContext(opciones);
  const p = await contexto.newPage();
  p.on('pageerror', (e) => fallos.push(`error: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') fallos.push(`consola: ${m.text()}`); });
  p.on('request', (r) => { if (!r.url().startsWith(url)) fallos.push(`petición externa: ${r.url()}`); });
  await p.goto(url + ancla);
  if (!enInicio) await p.getByRole('button', { name: 'Ver un ejemplo' }).click();
  return p;
}
const en = (p, id) => p.waitForSelector(`.p-${id}`, { timeout: 3000 }).then(() => true, () => false);

const IDS = ['apertura', 'primera', 'total', 'palabras', 'hora', 'calendario', 'temas', 'reparto', 'modales', 'construido', 'personalidad', 'resumen'];

async function pantallas(nombre, opciones, ancla) {
  const p = await abrir({ ...opciones, reducedMotion: 'reduce' }, ancla);
  for (const id of IDS) {
    ok(await en(p, id), `${nombre}: no llega a ${id}`);
    await p.evaluate(() => document.fonts.ready);
    const mal = await p.evaluate(() => {
      const m = document.querySelector('.marco').getBoundingClientRect();
      const cajas = [...document.querySelectorAll('.titular, .detalle, .otra-vez, .reloj, .mandos p, .cifra b, blockquote p, .primero span, .temas li, .modales dl, .resumen article, .resumen dl, .palabras svg, .edificio span, .reparto svg, .retrato')].map((e) => [e.className || e.tagName, e]);
      const r = [];
      for (const [n, e] of cajas) {
        const c = e.getBoundingClientRect();
        if (n !== 'B' && (c.left < m.left - 1 || c.right > m.right + 1 || c.top < m.top || c.bottom > m.bottom + 1 || e.scrollWidth > e.clientWidth + 1 && e.clientWidth && e.tagName !== 'svg')) r.push(`${n} se sale`);
        if (n !== 'B' && !e.closest('svg') && e.tagName !== 'svg' && parseFloat(getComputedStyle(e).fontSize) < 13) r.push(`${n} < 13 px`);
      }
      const t = [...document.querySelectorAll('.titular, .detalle, .otra-vez')].map((e) => e.getBoundingClientRect()).sort((a, b) => a.top - b.top);
      for (let i = 1; i < t.length; i++) if (t[i].top < t[i - 1].bottom - 2) r.push('textos solapados');
      for (const [hijo, padre] of [['blockquote p', 'blockquote'], ['.primero span', '.primero'], ['.resumen dl', '.resumen article']]) {
        const h = document.querySelector(hijo)?.getBoundingClientRect(), q = document.querySelector(padre)?.getBoundingClientRect();
        if (h && (h.top < q.top || h.bottom > q.bottom)) r.push(`${hijo} no cabe`);
      }
      const abajo = Math.max(...[...document.querySelectorAll('.reloj text, .reloj rect, .meses > div, .ia, .hoja, .edificio li')].map((e) => e.getBoundingClientRect().bottom));
      const arriba = Math.min(...[...document.querySelectorAll('.reloj text, .reloj rect, .meses > div, .ia, .hoja, .edificio li')].map((e) => e.getBoundingClientRect().top));
      const pie = document.querySelector('.detalle')?.getBoundingClientRect().top;
      if (pie && abajo > pie + 1) r.push('el gráfico pisa el texto');
      if (arriba < document.querySelector('.titular').getBoundingClientRect().bottom - 8) r.push('el gráfico pisa el título');
      return r;
    });
    mal.forEach((x) => fallos.push(`${nombre}/${id}: ${x}`));
    await p.evaluate(axe);
    const { violations } = await p.evaluate(() => axe.run());
    violations.forEach((v) => fallos.push(`${nombre}/${id}: axe ${v.id} ${v.nodes[0].target}`));
    if (id !== IDS.at(-1)) await p.keyboard.press('ArrowRight');
  }
}

async function gestos() {
  const p = await abrir({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await p.touchscreen.tap(300, 500);
  ok(await en(p, 'primera'), 'tocar a la derecha no avanza');
  await p.touchscreen.tap(40, 500);
  ok(await en(p, 'apertura'), 'tocar a la izquierda no vuelve');
  await p.mouse.move(300, 500); await p.mouse.down(); await p.waitForTimeout(400);
  ok(await p.locator('.en-pausa').count(), 'mantener no pausa');
  await p.mouse.up(); await p.waitForTimeout(700);
  ok(!(await p.locator('.en-pausa').count()) && await p.locator('.p-apertura').count(), 'al soltar no sigue donde estaba');
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); // interrumpe la transición
  ok(await en(p, 'total'), 'dos avances rápidos no llegan a la tercera');
  for (const id of IDS.slice(3)) { await p.keyboard.press('ArrowRight'); ok(await en(p, id), `no llega a ${id}`); }
  await p.getByRole('button', { name: 'Ver otra vez' }).click();
  ok(await en(p, 'apertura'), '«Ver otra vez» no vuelve al principio');
}

async function pausaYSolo() {
  const p = await abrir({ viewport: { width: 390, height: 844 } });
  await p.getByRole('button', { name: 'Pausar' }).click();
  await p.waitForTimeout(9000);
  ok(await p.locator('.p-apertura').count(), 'en pausa avanza igualmente');
  await p.getByRole('button', { name: 'Seguir' }).click();
  ok(await p.waitForSelector('.p-primera', { timeout: 10000 }).then(() => true, () => false), 'no avanza sola');
}

async function importar(nombre, viewport) {
  const p = await abrir({ viewport, reducedMotion: 'reduce', timezoneId: 'Europe/Madrid' }, '', true);
  const revisar = async (donde) => {
    await p.evaluate(axe);
    (await p.evaluate(() => axe.run())).violations.forEach((v) => fallos.push(`${nombre}/${donde}: axe ${v.id} ${v.nodes[0].target}`));
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${nombre}/${donde}: se sale a lo ancho`);
  };
  const elegir = (name, buffer) => p.setInputFiles('input[type=file]', { name, mimeType: 'application/zip', buffer });
  await revisar('inicio');
  await elegir('proyectos.json', Buffer.from(JSON.stringify({ formato: 'ia-wrapped-proyectos', proyectos: [{ nombre: 'Uno', dias: { '2026-01-02': 2 } }] })));
  await p.getByText('Añade ahora tus chats').waitFor();
  await p.getByRole('button', { name: 'Empezar de cero' }).click();
  await elegir('manifest.json', Buffer.from('{"data_files":[]}'));
  await p.getByText('lista de descargas de Claude').waitFor();
  await revisar('error');
  await elegir('conversations-000.zip', zip([['conversations.json', JSON.stringify(EXPORTACION)]]));
  await p.getByRole('button', { name: /2025/ }).waitFor();
  await revisar('años');
  // Sumar otro archivo, uno repetido y uno malo: suma lo nuevo, no duplica y no pierde lo que había.
  const suelto = [chat('Otro', [mensaje('human', '2026-06-01T10:00:00Z', [texto('hola')])])];
  await elegir('conversations.json', Buffer.from(JSON.stringify([...EXPORTACION, ...suelto])));
  await p.getByText('4 conversaciones').waitFor();
  await elegir('malo.zip', Buffer.from('nada'));
  await p.getByText('dañado').waitFor();
  ok(await p.getByText('4 conversaciones').isVisible(), `${nombre}: un archivo malo borra los buenos`);
  await revisar('varios');
  await p.getByRole('button', { name: /2025/ }).click();
  await p.keyboard.press('ArrowRight');
  ok(await en(p, 'primera'), `${nombre}: el archivo propio no llega a la historia`);
  ok((await p.textContent('blockquote')).includes('<img src=x'), `${nombre}: el texto del chat no se pinta como texto`);
  ok(!(await p.locator('blockquote img').count()), `${nombre}: el texto del chat se pinta como HTML`);
  await p.getByRole('button', { name: 'Salir' }).click();
  ok(await p.getByText('4 conversaciones').isVisible(), `${nombre}: al salir se pierden los archivos`);
  await p.getByRole('button', { name: 'Empezar de cero' }).click();
  // Cifras enormes.
  const largo = Array.from({ length: 40 }, (_, i) => chat('x', Array.from({ length: 30 }, (_, k) => mensaje('human', `2026-0${1 + (i % 9)}-1${k % 10}T10:00:00Z`, [texto('supercalifragilisticoespialidoso'.repeat(k ? 1 : 6) + ' palabra'.repeat(1000))]))));
  await elegir('conversations-000.zip', zip([['conversations.json', JSON.stringify(largo)]]));
  await p.getByRole('button', { name: /Ver mi 2026/ }).click();
  for (const id of ['apertura', 'primera', 'total', 'palabras']) {
    ok(await en(p, id), `${nombre}: con cifras enormes no llega a ${id}`);
    ok(await p.evaluate(() => [...document.querySelectorAll('.titular, .detalle, blockquote p')].every((e) => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().bottom <= innerHeight)), `${nombre}/${id}: cifras enormes no caben`);
    await p.keyboard.press('ArrowRight');
  }
  ok((await p.textContent('.mandos p')).startsWith('Del 1 de enero al'), `${nombre}: falta el periodo`);
}

await Promise.all([
  importar('importar móvil', { width: 360, height: 640 }),
  importar('importar escritorio', { width: 1280, height: 800 }),
  pantallas('móvil', { viewport: { width: 390, height: 844 } }),
  pantallas('móvil pequeño', { viewport: { width: 320, height: 568 } }),
  pantallas('navegador de iPhone', { viewport: { width: 390, height: 664 } }),
  pantallas('escritorio', { viewport: { width: 1280, height: 800 } }),
  ...['maratonista', 'pregunton', 'arquitecto', 'diplomatico', 'explorador'].map((id) => pantallas(id, { viewport: { width: 360, height: 640 } }, `#${id}`)),
  gestos(),
  pausaYSolo(),
]);
await navegador.close();
await servidor.close();
console.log(fallos.length ? fallos.join('\n') : 'SIN ERRORES');
process.exit(fallos.length ? 1 : 0);
