const enteros = new Intl.NumberFormat('es-ES', { useGrouping: 'always', maximumFractionDigits: 0 });
export const numero = (n) => enteros.format(n);
export const porcentaje = (parte) => `${Math.round(parte * 100)} %`;
export const hora = (h) => `${h}:00`;
