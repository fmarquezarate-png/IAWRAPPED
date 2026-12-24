const NOCHE = [22, 23, 0, 1, 2, 3]; // de 22:00 a 4:00

/** Hora con más mensajes (en empate, la primera). null si no hay ninguno. */
export function horaFavorita(porHora) {
  if (porHora.length !== 24) throw new Error('Se esperaban 24 horas');
  const mensajes = Math.max(...porHora);
  return mensajes > 0 ? { hora: porHora.indexOf(mensajes), mensajes } : null;
}

/** Parte (0 a 1) de los mensajes enviados entre las 22:00 y las 4:00. */
export function parteDeNoche(porHora) {
  const total = porHora.reduce((a, b) => a + b, 0);
  return total ? NOCHE.reduce((a, h) => a + porHora[h], 0) / total : 0;
}

/** Regla PROVISIONAL: solo existe el búho; las demás se cierran con Fran. */
export function personalidad(porHora) {
  const noche = parteDeNoche(porHora);
  return noche >= 0.35 ? { id: 'buho', nombre: 'Búho de madrugada', noche } : null;
}

export function resumenDelAnio({ anio, mensajesPorHora }) {
  return {
    anio,
    mensajesPorHora,
    favorita: horaFavorita(mensajesPorHora),
    personalidad: personalidad(mensajesPorHora),
  };
}
