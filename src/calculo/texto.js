export const limpiar = (t) => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
export const palabras = (t) => t.match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu) ?? [];
const veces = (t, exp) => (t.match(exp) ?? []).length;
export const porFavor = (t) => veces(limpiar(t), /\b(?:por favor|porfa(?:vor|s)?|please)\b/g);
export const gracias = (t) => veces(limpiar(t), /\b(?:gracias|thanks|thank you)\b/g);
