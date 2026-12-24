// Prueba en navegador de la construcción (dist/). Necesita Playwright instalado en el sistema.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { preview } from 'vite';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const servidor = await preview({ preview: { port: 4199, strictPort: true } });
const url = 'http://localhost:4199/';
const navegador = await chromium.launch();
const fallos = [];
const ok = (cond, que) => { if (!cond) fallos.push(que); };

async function abrir(opciones) {
  const contexto = await navegador.newContext(opciones);
  const p = await contexto.newPage();
  p.on('pageerror', (e) => fallos.push(`error: ${e.message}`));
  p.on('request', (r) => { if (!r.url().startsWith(url)) fallos.push(`petición externa: ${r.url()}`); });
  await p.goto(url);
  return p;
}
const en = (p, id) => p.waitForSelector(`.p-${id}`, { timeout: 3000 }).then(() => true, () => false);

async function pantallas(nombre, opciones) {
  const p = await abrir({ ...opciones, reducedMotion: 'reduce' });
  for (const id of ['apertura', 'hora', 'personalidad']) {
    ok(await en(p, id), `${nombre}: no llega a ${id}`);
    await p.evaluate(() => document.fonts.ready);
    const mal = await p.evaluate(() => {
      const m = document.querySelector('.marco').getBoundingClientRect();
      const cajas = [...document.querySelectorAll('.titular, .detalle, .otra-vez, .reloj, .mandos p, .cifra b')].map((e) => [e.className || e.tagName, e]);
      const r = [];
      for (const [n, e] of cajas) {
        const c = e.getBoundingClientRect();
        if (n !== 'B' && (c.left < m.left - 1 || c.right > m.right + 1 || c.top < m.top || c.bottom > m.bottom + 1 || e.scrollWidth > e.clientWidth + 1 && e.clientWidth)) r.push(`${n} se sale`);
        if (n !== 'B' && !e.closest('svg') && e.tagName !== 'svg' && parseFloat(getComputedStyle(e).fontSize) < 13) r.push(`${n} < 13 px`);
      }
      const t = [...document.querySelectorAll('.titular, .detalle, .otra-vez')].map((e) => e.getBoundingClientRect()).sort((a, b) => a.top - b.top);
      for (let i = 1; i < t.length; i++) if (t[i].top < t[i - 1].bottom - 2) r.push('textos solapados');
      return r;
    });
    mal.forEach((x) => fallos.push(`${nombre}/${id}: ${x}`));
    await p.evaluate(axe);
    const { violations } = await p.evaluate(() => axe.run());
    violations.forEach((v) => fallos.push(`${nombre}/${id}: axe ${v.id} ${v.nodes[0].target}`));
    if (id !== 'personalidad') await p.keyboard.press('ArrowRight');
  }
}

async function gestos() {
  const p = await abrir({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await p.touchscreen.tap(300, 500);
  ok(await en(p, 'hora'), 'tocar a la derecha no avanza');
  await p.touchscreen.tap(40, 500);
  ok(await en(p, 'apertura'), 'tocar a la izquierda no vuelve');
  await p.mouse.move(300, 500); await p.mouse.down(); await p.waitForTimeout(400);
  ok(await p.locator('.en-pausa').count(), 'mantener no pausa');
  await p.mouse.up(); await p.waitForTimeout(700);
  ok(!(await p.locator('.en-pausa').count()) && await p.locator('.p-apertura').count(), 'al soltar no sigue donde estaba');
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); // interrumpe la transición
  ok(await en(p, 'personalidad'), 'dos avances rápidos no llegan a la tercera');
  await p.getByRole('button', { name: 'Ver otra vez' }).click();
  ok(await en(p, 'apertura'), '«Ver otra vez» no vuelve al principio');
}

async function pausaYSolo() {
  const p = await abrir({ viewport: { width: 390, height: 844 } });
  await p.getByRole('button', { name: 'Pausar' }).click();
  await p.waitForTimeout(9000);
  ok(await p.locator('.p-apertura').count(), 'en pausa avanza igualmente');
  await p.getByRole('button', { name: 'Seguir' }).click();
  ok(await p.waitForSelector('.p-hora', { timeout: 10000 }).then(() => true, () => false), 'no avanza sola');
}

await Promise.all([
  pantallas('móvil', { viewport: { width: 390, height: 844 } }),
  pantallas('móvil pequeño', { viewport: { width: 320, height: 568 } }),
  pantallas('navegador de iPhone', { viewport: { width: 390, height: 664 } }),
  pantallas('escritorio', { viewport: { width: 1280, height: 800 } }),
  gestos(),
  pausaYSolo(),
]);
await navegador.close();
await servidor.close();
console.log(fallos.length ? fallos.join('\n') : 'SIN ERRORES');
process.exit(fallos.length ? 1 : 0);
