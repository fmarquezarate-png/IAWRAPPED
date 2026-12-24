const enteros = new Intl.NumberFormat('es-ES', { useGrouping: 'always', maximumFractionDigits: 0 });
const fecha = (opciones) => { const f = new Intl.DateTimeFormat('es-ES', opciones); return (d) => f.format(d); };
export const numero = (n) => enteros.format(n);
export const porcentaje = (parte) => `${Math.round(parte * 100)} %`;
export const hora = (h) => `${h}:00`;
export const plural = (n, uno, varios) => `${numero(n)} ${n === 1 ? uno : varios}`;
export const diaYMes = fecha({ day: 'numeric', month: 'long' });
export const MESES = Array.from({ length: 12 }, (_, m) => fecha({ month: 'long' })(new Date(2026, m, 1)));
export const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/** Recorta por palabras enteras para que quepa en una burbuja. */
export function recortar(texto, maximo) {
  const t = texto.replace(/\s+/g, ' ').trim();
  if (t.length <= maximo) return t;
  const corte = t.slice(0, maximo);
  return `${corte.slice(0, corte.lastIndexOf(' ') > maximo * 0.6 ? corte.lastIndexOf(' ') : maximo)}…`;
}
