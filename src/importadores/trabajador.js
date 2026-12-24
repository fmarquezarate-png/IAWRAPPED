// Lee y calcula en segundo plano. De aquí solo salen los resúmenes y los recuentos: los chats no llegan a la página.
import { leer, unir } from './index.js';
import { ErrorDeImportacion } from './errores.js';
import { resumenesPorAnio } from '../calculo/resumen.js';

addEventListener('message', async ({ data: archivos }) => {
  const listas = [];
  const errores = archivos.map(() => null);
  for (const [i, archivo] of archivos.entries()) {
    // Un archivo malo no estropea los demás.
    try { listas.push(await leer(archivo)); } catch (e) {
      errores[i] = e instanceof ErrorDeImportacion ? e.message : 'No hemos podido leer el archivo. Prueba en un ordenador o vuelve a descargarlo.';
    }
  }
  const todas = unir(listas);
  const fuentes = {};
  for (const c of todas) fuentes[c.ia] = (fuentes[c.ia] ?? 0) + 1;
  postMessage({ errores, fuentes: Object.entries(fuentes), resumenes: resumenesPorAnio(todas) });
});
