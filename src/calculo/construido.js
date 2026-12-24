/** Proyectos → lo construido en un año, o null si no hay nada. */
export function construidoEn(proyectos, anio) {
  const porDia = new Map();
  const lista = [];
  for (const { nombre, dias } of proyectos) {
    let n = 0;
    for (const [dia, cuantos] of dias) {
      if (Number(dia.slice(0, 4)) !== anio) continue;
      n += cuantos;
      porDia.set(dia, (porDia.get(dia) ?? 0) + cuantos);
    }
    if (n) lista.push({ nombre, n });
  }
  if (!lista.length) return null;
  const [dia, n] = [...porDia].reduce((a, b) => (b[1] > a[1] ? b : a));
  const [a, m, d] = dia.split('-').map(Number);
  return { proyectos: lista.sort((x, y) => y.n - x.n), cambios: lista.reduce((s, p) => s + p.n, 0), record: { fecha: new Date(a, m - 1, d), n } };
}
