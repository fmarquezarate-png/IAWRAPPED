import { gracias, palabras, porFavor } from './texto.js';
import { temaDe } from './temas.js';
import { construidoEn } from './construido.js';
import { personalidad } from './personalidad.js';

const DIA = 86_400_000;
const PALABRAS_POR_PAGINA = 300;
const esNoche = (h) => h >= 22 || h < 4;
// Número de día sin horas ni cambios de hora: sirve para contar días seguidos.
const numeroDeDia = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DIA;
const fechaDe = (n) => { const u = new Date(n * DIA); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()); };
const indiceMaximo = (lista) => lista.indexOf(Math.max(...lista));
const suma = (lista) => lista.reduce((a, b) => a + b, 0);

export function rachaMasLarga(dias) {
  const orden = [...dias].sort((a, b) => a - b);
  let mejor = null;
  let inicio = 0;
  orden.forEach((d, i) => {
    if (i && d !== orden[i - 1] + 1) inicio = i;
    const largo = i - inicio + 1;
    if (!mejor || largo > mejor.dias) mejor = { dias: largo, desde: orden[inicio], hasta: d };
  });
  return mejor;
}

/**
 * Conversaciones en formato común → cifras del año. Horas y días, en la hora del aparato.
 * Formato: { ia, titulo, mensajes: [{ de: 'persona' | 'ia', fecha: Date, texto }] }
 * Devuelve null si no hay ningún mensaje de la persona en ese año.
 */
export function resumenDelAnio(conversaciones, { anio, hasta, proyectos = [] }) {
  const porHora = Array(24).fill(0);
  const porMes = Array(12).fill(0);
  const porDia = new Map();
  const porIa = new Map();
  const porTema = new Map();
  let chats = 0, mensajes = 0, totalPalabras = 0, favores = 0, gracia = 0, conModales = 0, cortos = 0, primera = null;

  for (const c of conversaciones) {
    const mios = c.mensajes.filter((m) => m.de === 'persona' && m.fecha.getFullYear() === anio);
    if (!mios.length) continue;
    chats += 1;
    mensajes += mios.length;
    if (mios.length <= 2) cortos += 1;
    porIa.set(c.ia, (porIa.get(c.ia) ?? 0) + mios.length);
    const tema = temaDe({ titulo: c.titulo, mensajes: mios });
    if (tema) porTema.set(tema, (porTema.get(tema) ?? 0) + 1);
    for (const m of mios) {
      const f = porFavor(m.texto);
      const g = gracias(m.texto);
      favores += f;
      gracia += g;
      if (f + g) conModales += 1;
      totalPalabras += palabras(m.texto).length;
      porHora[m.fecha.getHours()] += 1;
      porMes[m.fecha.getMonth()] += 1;
      const d = numeroDeDia(m.fecha);
      porDia.set(d, (porDia.get(d) ?? 0) + 1);
      if (m.texto.trim() && (!primera || m.fecha < primera.fecha)) primera = { texto: m.texto.trim(), fecha: m.fecha, ia: c.ia };
    }
  }
  if (!mensajes) return null;

  const enero = numeroDeDia(new Date(anio, 0, 1));
  const racha = rachaMasLarga(porDia.keys());
  const mes = indiceMaximo(porMes);
  const hora = indiceMaximo(porHora);
  const mayorAMenor = (mapa, total) => [...mapa].sort((a, b) => b[1] - a[1]).map(([nombre, n]) => ({ nombre, n, parte: n / total }));

  return {
    anio,
    hasta,
    chats,
    mensajes,
    palabras: totalPalabras,
    paginas: Math.round(totalPalabras / PALABRAS_POR_PAGINA),
    primera,
    porHora,
    favorita: { hora, mensajes: porHora[hora] },
    dias: { activos: porDia.size, transcurridos: numeroDeDia(hasta) - enero + 1 },
    calendario: Array.from({ length: 12 }, (_, m) =>
      Array.from({ length: new Date(anio, m + 1, 0).getDate() }, (_, i) => {
        const d = numeroDeDia(new Date(anio, m, i + 1));
        return d >= racha.desde && d <= racha.hasta ? 'racha' : porDia.has(d) ? 'activo' : d > numeroDeDia(hasta) ? 'futuro' : 'vacio';
      })),
    mes: { indice: mes, mensajes: porMes[mes] },
    racha: { dias: racha.dias, desde: fechaDe(racha.desde), hasta: fechaDe(racha.hasta) },
    temas: mayorAMenor(porTema, chats),
    ias: mayorAMenor(porIa, mensajes),
    construido: construidoEn(proyectos, anio),
    modales: { porFavor: favores, gracias: gracia },
    personalidad: personalidad({
      noche: suma(porHora.filter((_, h) => esNoche(h))) / mensajes,
      mensajesPorChat: mensajes / chats,
      chatsCortos: cortos / chats,
      palabrasPorMensaje: totalPalabras / mensajes,
      conModales: conModales / mensajes,
      temasDistintos: porTema.size,
    }),
  };
}

/** Un resumen por cada año con mensajes, del más reciente al más antiguo. El último llega hasta la última fecha del archivo. */
export function resumenesPorAnio(conversaciones, proyectos = []) {
  const anios = new Set();
  let ultima = 0;
  for (const c of conversaciones) for (const m of c.mensajes) {
    ultima = Math.max(ultima, m.fecha.getTime());
    if (m.de === 'persona') anios.add(m.fecha.getFullYear());
  }
  const fin = new Date(ultima);
  return [...anios].sort((a, b) => b - a).map((anio) =>
    resumenDelAnio(conversaciones, { anio, proyectos, hasta: anio === fin.getFullYear() ? fin : new Date(anio, 11, 31) }));
}
