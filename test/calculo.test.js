import { describe, expect, it } from 'vitest';
import { rachaMasLarga, resumenDelAnio } from '../src/calculo/resumen.js';
import { personalidad } from '../src/calculo/personalidad.js';
import { gracias, palabras, porFavor } from '../src/calculo/texto.js';
import { temaDe } from '../src/calculo/temas.js';
import { numero, recortar } from '../src/historia/formato.js';
import { crearEjemplo } from '../src/ejemplo.js';

const yo = (texto, ...fecha) => ({ de: 'persona', texto, fecha: new Date(...fecha) });
const chat = (mensajes, resto = {}) => ({ ia: 'ChatGPT', titulo: '', mensajes, ...resto });
const opciones = { anio: 2026, hasta: new Date(2026, 11, 24) };

describe('resumen del año', () => {
  it('cuenta solo los mensajes de la persona y de ese año', () => {
    const r = resumenDelAnio([
      chat([yo('hola que tal', 2026, 2, 1, 9), { de: 'ia', texto: 'muy bien', fecha: new Date(2026, 2, 1, 9) }]),
      chat([yo('del pasado', 2025, 11, 31, 23, 59)]),
      chat([yo('cruza el año', 2025, 11, 31, 23, 59), yo('feliz año', 2026, 0, 1, 0, 1)]),
    ], opciones);
    expect(r).toMatchObject({ chats: 2, mensajes: 2, palabras: 5 });
    expect(r.primera.texto).toBe('feliz año');
    expect(r.dias).toEqual({ activos: 2, transcurridos: 358 });
  });
  it('sin mensajes no inventa un resumen', () => {
    expect(resumenDelAnio([], opciones)).toBeNull();
    expect(resumenDelAnio([chat([yo('x', 2024, 1, 1)])], opciones)).toBeNull();
  });
  it('reparte entre IA por mensajes', () => {
    const r = resumenDelAnio([chat([yo('a', 2026, 1, 1), yo('b', 2026, 1, 1), yo('c', 2026, 1, 1)]), chat([yo('d', 2026, 1, 1)], { ia: 'Claude' })], opciones);
    expect(r.ias.map((x) => [x.nombre, x.parte])).toEqual([['ChatGPT', 0.75], ['Claude', 0.25]]);
  });
  it('el calendario marca racha, días sueltos, vacíos y futuros', () => {
    const r = resumenDelAnio([chat([yo('a', 2026, 0, 1), yo('b', 2026, 0, 2), yo('c', 2026, 0, 9)])], opciones);
    expect(r.calendario[0].slice(0, 3)).toEqual(['racha', 'racha', 'vacio']);
    expect(r.calendario[0][8]).toBe('activo');
    expect(r.calendario[11][24]).toBe('futuro');
    expect(r.calendario[1]).toHaveLength(28);
  });
  it('la racha aguanta el cambio de hora y el cambio de mes', () => {
    const dias = [28, 29, 30, 31, 32].map((d) => chat([yo('a', 2026, 2, d, 12)])); // el 29 de marzo cambia la hora en España
    const { racha } = resumenDelAnio(dias, opciones);
    expect(racha.dias).toBe(5);
    expect(racha.hasta.getMonth()).toBe(3);
    expect(rachaMasLarga([1, 2, 5, 6, 7, 9])).toEqual({ dias: 3, desde: 5, hasta: 7 });
  });
});

describe('texto y temas', () => {
  it('cuenta modales con y sin tildes ni mayúsculas', () => {
    expect(porFavor('POR FAVOR, porfa y please')).toBe(3);
    expect(gracias('¡Gracias! thanks')).toBe(2);
    expect(gracias('desgraciadamente')).toBe(0);
  });
  it('cuenta palabras sin signos sueltos', () => expect(palabras('¿Qué tal? — 3 cosas…')).toHaveLength(4));
  it('deduce el tema o admite que no lo sabe', () => {
    expect(temaDe(chat([yo('Dame una receta', 2026, 1, 1)]))).toBe('Cocina');
    expect(temaDe(chat([yo('hola', 2026, 1, 1)]))).toBeNull();
  });
  it('recorta por palabras enteras', () => {
    expect(recortar('uno dos tres cuatro', 13)).toBe('uno dos tres…');
    expect(recortar('a'.repeat(50), 10)).toBe(`${'a'.repeat(10)}…`);
    expect(numero(1184)).toBe('1.184');
  });
});

describe('personalidad', () => {
  const neutro = { noche: 0.1, mensajesPorChat: 4, chatsCortos: 0.3, palabrasPorMensaje: 20, conModales: 0.05, temasDistintos: 7 };
  it.each([
    ['buho', { noche: 0.35 }], ['maratonista', { mensajesPorChat: 10 }], ['pregunton', { chatsCortos: 0.6 }],
    ['arquitecto', { palabrasPorMensaje: 60 }], ['diplomatico', { conModales: 0.2 }], ['explorador', {}],
  ])('%s justo en su umbral', (id, rasgo) => expect(personalidad({ ...neutro, ...rasgo }).id).toBe(id));
  it('si varias llegan, gana la que más lo supera', () => {
    expect(personalidad({ ...neutro, noche: 0.36, palabrasPorMensaje: 120 }).id).toBe('arquitecto');
  });
});

it('el ejemplo es siempre el mismo y pasa por todas las pantallas', () => {
  const calcular = () => { const { conversaciones, ...o } = crearEjemplo(); return resumenDelAnio(conversaciones, o); };
  const r = calcular();
  expect(calcular()).toEqual(r);
  expect(r.ias).toHaveLength(2);
  expect(r.temas.length).toBeGreaterThanOrEqual(5);
  expect(r.personalidad.id).toBe('buho');
});
