import { describe, expect, it } from 'vitest';
import { horaFavorita, parteDeNoche, personalidad, resumenDelAnio } from '../src/calculo/resumen.js';
import { numero, porcentaje } from '../src/historia/formato.js';
import { EJEMPLO } from '../src/ejemplo.js';

const dia = (valores) => Array.from({ length: 24 }, (_, h) => valores[h] ?? 0);

describe('resumen del año', () => {
  it('encuentra la hora favorita y, en empate, la primera', () => {
    expect(horaFavorita(dia({ 9: 5, 20: 8 }))).toEqual({ hora: 20, mensajes: 8 });
    expect(horaFavorita(dia({ 9: 5, 20: 5 })).hora).toBe(9);
  });
  it('sin mensajes no inventa nada', () => {
    const r = resumenDelAnio({ anio: 2026, mensajesPorHora: dia({}) });
    expect(r.favorita).toBeNull();
    expect(r.personalidad).toBeNull();
  });
  it('la noche va de 22:00 a 4:00', () => {
    expect(parteDeNoche(dia({ 22: 1, 3: 1, 4: 1, 21: 1 }))).toBe(0.5);
  });
  it('el búho exige al menos un 35 % de noche', () => {
    expect(personalidad(dia({ 23: 35, 12: 65 })).id).toBe('buho');
    expect(personalidad(dia({ 23: 34, 12: 66 }))).toBeNull();
  });
  it('rechaza datos que no sean de 24 horas', () => {
    expect(() => horaFavorita([1, 2])).toThrow();
  });
  it('formatea en castellano', () => {
    expect(numero(1184)).toBe('1.184');
    expect(porcentaje(resumenDelAnio(EJEMPLO).personalidad.noche)).toBe('41 %');
  });
});
