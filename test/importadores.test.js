import { describe, expect, it } from 'vitest';
import { leer, unir } from '../src/importadores/index.js';
import { abrirZip, leerTexto } from '../src/importadores/zip.js';
import { resumenesPorAnio } from '../src/calculo/resumen.js';
import { EXPORTACION } from './datos-inventados/claude.js';
import { ARCHIVOS } from './datos-inventados/claudeCode.js';
import { zip } from './datos-inventados/zip.js';

const leerTodo = async (archivos) => unir(await Promise.all(archivos.map(leer)));
const importar = async (archivos) => (await leerTodo(archivos)).conversaciones;
const json = JSON.stringify(EXPORTACION);
const archivo = (nombre, datos) => new File([datos], nombre);
const bueno = () => archivo('conversations-000.zip', zip([['conversations.json', json]]));

describe('importador de Claude', () => {
  it('lee el ZIP y lo pasa al formato común', async () => {
    const [c] = await importar([bueno()]);
    expect(c).toMatchObject({ ia: 'Claude', titulo: 'Receta de lentejas' });
    expect(c.mensajes.map((m) => [m.de, m.texto])).toEqual([['persona', 'Dame una receta, por favor'], ['ia', ''], ['persona', 'gracias']]);
    expect(c.mensajes[0].fecha.toISOString()).toBe('2026-03-02T12:00:00.123Z');
  });
  it('lee un ZIP64, el formato de los archivos enormes', async () => {
    expect(await importar([archivo('conversations-000.zip', zip([['conversations.json', json]], { zip64: true }))])).toHaveLength(3);
  });
  it('un mensaje solo con imagen cuenta, sin texto; uno sin fecha válida, no', async () => {
    expect((await importar([bueno()]))[2].mensajes).toEqual([{ de: 'persona', fecha: new Date('2026-05-10T09:00:00Z'), texto: '' }]);
  });
  it('acepta el JSON suelto y no duplica si se eligen los dos', async () => {
    expect(await importar([bueno(), archivo('conversations.json', json)])).toHaveLength(3);
  });
  it('separa por años; el último acaba en la última fecha del archivo', async () => {
    const [a, b] = resumenesPorAnio(await importar([bueno()]));
    expect([a.anio, a.chats, a.mensajes, a.palabras, b.anio, b.mensajes]).toEqual([2026, 2, 3, 6, 2025, 1]);
    expect(a.hasta.toISOString()).toBe('2026-05-10T09:00:00.000Z');
    expect(b.hasta.getMonth()).toBe(11);
    expect(a.modales).toEqual({ porFavor: 1, gracias: 1 });
  });
  it.each([
    ['la lista de descargas', 'manifest.json', '{"data_files":[]}', /lista de descargas/],
    ['ChatGPT', 'conversations.json', '[{"mapping":{}}]', /ChatGPT/],
    ['sin conversaciones', 'conversations.json', '[]', /ninguna conversación/],
    ['otro JSON', 'a.json', '{"a":1}', /No reconocemos/],
    ['JSON cortado', 'conversations.json', json.slice(0, 90), /dañado/],
    ['vacío', 'x.zip', '', /vacío/],
    ['no es un ZIP', 'x.zip', 'hola', /dañado/],
    ['ZIP cortado', 'x.zip', zip([['conversations.json', json]]).subarray(0, 300), /dañado/],
    ['ZIP sin chats', 'x.zip', zip([['memories.json', '[]']]), /no están tus chats/],
    ['otro tipo', 'foto.png', 'x', /Elige el ZIP/],
  ])('explica el fallo: %s', async (_, nombre, datos, mensaje) => {
    await expect(importar([archivo(nombre, datos)])).rejects.toThrow(mensaje);
  });
  it('corta un ZIP que miente sobre su tamaño', async () => {
    const f = archivo('x.zip', zip([['conversations.json', ' '.repeat(50_000)]], { mentira: 10 }));
    const [e] = await abrirZip(f);
    await expect(leerTexto(f, e, 20_000)).rejects.toThrow(/demasiado grande/);
  });
});

describe('proyectos de Claude Code', () => {
  const proyectos = (lista) => archivo('proyectos.json', JSON.stringify({ formato: 'ia-wrapped-proyectos', version: 1, proyectos: lista }));
  it('suma su pantalla sin tocar los mensajes', async () => {
    const solo = resumenesPorAnio((await leerTodo([bueno()])).conversaciones)[0];
    const { conversaciones, proyectos: ps } = await leerTodo([bueno(), proyectos([
      { nombre: 'A', dias: { '2026-01-02': 3, '2025-01-02': 50 } }, { nombre: 'B', dias: { '2026-01-02': 4, '2026-02-01': 5 } },
    ])]);
    const junto = resumenesPorAnio(conversaciones, ps)[0];
    expect(junto.construido).toEqual({ proyectos: [{ nombre: 'B', n: 9 }, { nombre: 'A', n: 3 }], cambios: 12, record: { fecha: new Date(2026, 0, 2), n: 7 } });
    expect({ ...junto, construido: null }).toEqual(solo);
  });
  it('descarta datos raros y avisa si no queda nada', async () => {
    const { proyectos: ps } = await leerTodo([proyectos([null, { nombre: 'x'.repeat(99), dias: { ayer: 1, '2026-01-01': -1, '2026-01-02': 2 } }])]);
    expect(ps).toEqual([{ nombre: 'x'.repeat(40), dias: [['2026-01-02', 2]] }]);
    await expect(leer(proyectos([]))).rejects.toThrow(/vacío o dañado/);
  });
});

describe('sesiones de Claude Code en el ordenador', () => {
  const copia = () => archivo('settings.zip', zip(ARCHIVOS));
  it('cuenta solo lo que escribió la persona, una vez', async () => {
    const cs = await importar([copia()]);
    expect(cs.map((c) => [c.ia, c.mensajes.map((m) => m.texto)])).toEqual([
      ['Claude Code', ['Arregla el botón, por favor', 'Mira esto', '']],
      ['Claude Code', ['Otra sesión']],
    ]);
  });
  it('se suma a los chats de Claude y aparece en el reparto', async () => {
    const [r] = resumenesPorAnio(await importar([bueno(), copia()]));
    expect(r.ias.map((i) => [i.nombre, i.n])).toEqual([['Claude Code', 4], ['Claude', 3]]);
  });
});
