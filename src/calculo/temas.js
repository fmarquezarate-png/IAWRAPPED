import { limpiar, palabras } from './texto.js';

// Temas por palabras, sin IA: es una aproximación y así se dice en pantalla. Sin tildes y en minúsculas.
const VOCABULARIO = {
  'Programación': 'codigo programar python javascript html css react sql api bug error funcion script web app github deploy excel macro formula',
  'Cocina': 'receta recetas cocinar cenar cena comida horno ingredientes huevos arroz pollo salsa pan postre menu',
  'Viajes': 'viaje viajar vuelo vuelos hotel itinerario ruta playa maleta turismo aeropuerto escapada',
  'Trabajo': 'reunion jefe cliente clientes informe presentacion proyecto equipo cv curriculum entrevista oferta correo',
  'Escritura e idiomas': 'traduce traducir traduccion redacta redactar texto parrafo ortografia ingles frances aleman catalan carta discurso',
  'Salud y deporte': 'entrenar entrenamiento gimnasio correr rutina musculo dormir dieta proteina lesion padel futbol yoga',
  'Dinero': 'ahorrar ahorro presupuesto hipoteca impuestos factura banco inversion alquiler nomina gastos',
  'Estudios': 'estudiar examen examenes apuntes deberes historia matematicas fisica universidad ejercicio resumen',
  'Casa': 'limpiar mancha lavadora plantas mueble muebles pintar decorar cocina reparar grifo mudanza',
  'Cine, libros y juegos': 'pelicula peliculas serie series libro libros novela juego juegos cancion musica regalo',
};
const TEMA_DE = new Map(Object.entries(VOCABULARIO).flatMap(([tema, lista]) => lista.split(' ').map((p) => [p, tema])));

/** Tema de una conversación, o null si ninguna palabra lo indica. El título pesa el triple. */
export function temaDe({ titulo = '', mensajes }) {
  const puntos = new Map();
  const sumar = (texto, peso) => {
    for (const p of new Set(palabras(limpiar(texto)))) {
      const tema = TEMA_DE.get(p);
      if (tema) puntos.set(tema, (puntos.get(tema) ?? 0) + peso);
    }
  };
  sumar(titulo, 3);
  sumar(mensajes.filter((m) => m.de === 'persona').map((m) => m.texto).join(' '), 1);
  let mejor = null;
  for (const [tema, p] of puntos) if (!mejor || p > mejor[1]) mejor = [tema, p];
  return mejor?.[0] ?? null;
}
