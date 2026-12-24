import { describe, expect, it } from 'vitest';
import { leer, unir } from '../src/importadores/index.js';
import { abrirZip, leerTexto } from '../src/importadores/zip.js';
import { resumenesPorAnio } from '../src/calculo/resumen.js';
import { EXPORTACION } from './datos-inventados/claude.js';
import { zip } from './datos-inventados/zip.js';

const importar = async (archivos) => unir(await Promise.all(archivos.map(leer)));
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
