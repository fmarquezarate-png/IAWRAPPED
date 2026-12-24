// Reglas validadas por Fran el 24/12/2026; los umbrales se ajustarán con exportaciones reales (docs/producto/PERSONALIDADES.md).
// Gana la que más supera su propio umbral; si ninguna llega, Explorador.
const REGLAS = [
  { id: 'buho', dato: 'noche', umbral: 0.35 },
  { id: 'maratonista', dato: 'mensajesPorChat', umbral: 10 },
  { id: 'pregunton', dato: 'chatsCortos', umbral: 0.6 },
  { id: 'arquitecto', dato: 'palabrasPorMensaje', umbral: 60 },
  { id: 'diplomatico', dato: 'conModales', umbral: 0.2 },
];

export function personalidad(rasgos) {
  let mejor = { id: 'explorador', valor: rasgos.temasDistintos, fuerza: 1 };
  let hay = false;
  for (const { id, dato, umbral } of REGLAS) {
    const fuerza = rasgos[dato] / umbral;
    if (fuerza >= 1 && (!hay || fuerza > mejor.fuerza)) { mejor = { id, valor: rasgos[dato], fuerza }; hay = true; }
  }
  return { id: mejor.id, valor: mejor.valor };
}
