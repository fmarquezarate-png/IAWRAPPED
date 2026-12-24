// Un año INVENTADO en el formato común. Siempre sale el mismo (azar con semilla). Nunca sustituir por datos reales.
const ANIO = 2026;
const HASTA = new Date(ANIO, 11, 24);
const PESO_HORA = [812, 540, 260, 95, 30, 12, 20, 64, 180, 320, 410, 455, 300, 240, 280, 390, 430, 460, 380, 350, 420, 610, 905, 1184];
const GANAS_MES = [0.5, 0.55, 0.6, 0.6, 0.62, 0.7, 0.93, 0.5, 0.75, 0.72, 0.68, 0.7];
const ASUNTOS = [
  [30, 'Error en una fórmula', ['Tengo un error en esta fórmula y no veo dónde está.', 'Ahora el código funciona, pero tarda una eternidad.', 'Explícame la función como si tuviera cinco años.']],
  [21, 'Receta con lo que hay', ['Tengo arroz, medio pollo y muy poca paciencia: dame una receta.', '¿Y si no tengo horno?', 'Hazme un menú para toda la semana sin repetir cena.']],
  [17, 'Escapada de tres días', ['Prepárame un itinerario de tres días sin madrugar.', '¿Qué meto en la maleta si no quiero facturar?', 'Busco una ruta tranquila cerca de la playa.']],
  [14, 'Correo difícil', ['Redacta un correo para mi jefe que suene amable pero firme.', 'Resume la reunión en cinco puntos.', 'Hazlo menos formal, que es un cliente de confianza.']],
  [10, 'Plan para volver al gimnasio', ['Hazme una rutina para volver a entrenar sin lesionarme.', '¿Cuánto debería dormir si entreno por la noche?']],
  [7, 'Qué película ver', ['Recomiéndame una película que no dure tres horas.', 'Algo como ese libro, pero más corto.']],
  [5, 'Mancha en el sofá', ['¿Cómo quito una mancha de vino?', 'El mueble es de madera, ¿lo estropeo?']],
  [4, 'Dudas sueltas', ['¿Por qué bostezamos?', 'No me ha quedado claro, dame otro ejemplo.']],
];
const COLETILLAS = ['Vamos paso a paso y dime qué harías tú primero.', 'Dame tres opciones y quédate con una.', 'Ten en cuenta que tengo poco tiempo y que prefiero algo sencillo.', 'No te enrolles mucho.', 'Compáralo con lo que me dijiste antes, porque creo que se contradice.'];

const PROYECTOS = [['Recetario', 214], ['Blog de viajes', 88], ['Cuentas de casa', 61], ['Quiz de cine', 34], ['Lista de la compra', 19], ['Tarjeta de boda', 6]]
  .map(([nombre, n], i) => ({ nombre, dias: [[`${ANIO}-0${i + 2}-14`, Math.ceil(n * 0.4)], [`${ANIO}-0${i + 3}-02`, Math.floor(n * 0.6)]] }));

function azarCon(semilla) {
  let s = semilla;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function crearEjemplo() {
  const azar = azarCon(2026);
  const una = (lista) => lista[Math.floor(azar() * lista.length)];
  const conPeso = (pesos) => {
    let r = azar() * pesos.reduce((a, b) => a + b, 0);
    return Math.max(0, pesos.findIndex((p) => (r -= p) < 0));
  };
  const conversaciones = [{
    ia: 'ChatGPT', titulo: 'Cena de emergencia',
    mensajes: [{ de: 'persona', fecha: new Date(ANIO, 0, 3, 21, 14), texto: '¿Qué puedo cenar con dos huevos, medio calabacín y cero ganas?' }],
  }];
  for (const d = new Date(ANIO, 0, 4); d <= HASTA; d.setDate(d.getDate() + 1)) {
    if (azar() > GANAS_MES[d.getMonth()]) continue;
    for (let n = 1 + Math.floor(azar() * 5); n > 0; n--) {
      const [, titulo, frases] = ASUNTOS[conPeso(ASUNTOS.map((a) => a[0]))];
      const ia = azar() < 0.63 ? 'ChatGPT' : 'Claude';
      const h = conPeso(PESO_HORA);
      const mensajes = Array.from({ length: 1 + Math.floor(azar() ** 2 * 14) }, (_, i) => ({
        de: 'persona',
        fecha: new Date(ANIO, d.getMonth(), d.getDate(), h, Math.min(59, i * 4)),
        texto: [azar() < 0.09 ? 'Por favor:' : '', una(frases), azar() < 0.7 ? una(COLETILLAS) : '', azar() < 0.4 ? una(COLETILLAS) : '', azar() < 0.05 ? '¡Gracias!' : ''].filter(Boolean).join(' '),
      }));
      conversaciones.push({ ia, titulo, mensajes });
    }
  }
  return { conversaciones, proyectos: PROYECTOS, anio: ANIO, hasta: HASTA };
}
