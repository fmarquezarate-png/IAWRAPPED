// Lee y calcula en segundo plano. De aquí solo salen los resúmenes: los chats no llegan a la página.
import { importar } from './index.js';
import { ErrorDeImportacion } from './errores.js';
import { resumenesPorAnio } from '../calculo/resumen.js';

addEventListener('message', async ({ data }) => {
  try {
    const resumenes = resumenesPorAnio(await importar(data));
    if (!resumenes.length) throw new ErrorDeImportacion('No hay ningún mensaje tuyo en este archivo.');
    postMessage({ resumenes });
  } catch (e) {
    postMessage({ error: e instanceof ErrorDeImportacion ? e.message : 'No hemos podido leer el archivo. Prueba en un ordenador o vuelve a descargarlo.' });
  }
});
