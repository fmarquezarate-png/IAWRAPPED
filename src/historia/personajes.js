import { numero, plural, porcentaje } from './formato.js';

// Aspecto y texto de cada personalidad. Las reglas que la eligen están en src/calculo/personalidad.js.
export const PERSONAJES = {
  buho: { nombre: 'Búho de madrugada', luna: '#ffd60a', plumas: ['#2340ff', '#5d74ff'], valorDeMuestra: 0.41,
    motivo: (v) => `El ${porcentaje(v)} de tus mensajes salieron entre las 22:00 y las 4:00.` },
  maratonista: { nombre: 'Oso maratonista', luna: '#8fd3ff', plumas: ['#7a2e0e', '#a8501f'], valorDeMuestra: 14,
    motivo: (v) => `Cuando empiezas, no paras: ${numero(v)} mensajes tuyos por conversación, de media.` },
  pregunton: { nombre: 'Conejo preguntón', luna: '#2340ff', plumas: ['#ffffff', '#ffc9e4'], valorDeMuestra: 0.68,
    motivo: (v) => `Preguntas y te vas: el ${porcentaje(v)} de tus chats tienen uno o dos mensajes tuyos.` },
  arquitecto: { nombre: 'Castor arquitecto', luna: '#ff9ecf', plumas: ['#2f7fc4', '#8fd3ff'], valorDeMuestra: 74,
    motivo: (v) => `Lo dejas todo atado: ${numero(v)} palabras por mensaje, de media.` },
  diplomatico: { nombre: 'Pingüino diplomático', luna: '#8fd3ff', plumas: ['#14110f', '#4a423d'], valorDeMuestra: 0.27,
    motivo: (v) => `Hay un «por favor» o un «gracias» en el ${porcentaje(v)} de tus mensajes.` },
  explorador: { nombre: 'Zorro explorador', luna: '#2340ff', plumas: ['#ff9ecf', '#ffd3ea'], valorDeMuestra: 9,
    motivo: (v) => `No te casas con nada: hablaste de ${plural(v, 'tema distinto', 'temas distintos')}.` },
};
