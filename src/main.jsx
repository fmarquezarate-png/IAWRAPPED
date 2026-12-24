import { createRoot } from 'react-dom/client';
import '@fontsource-variable/anybody/wdth.css';
import './historia/historia.css';
import Historia from './historia/Historia.jsx';
import { PERSONAJES } from './historia/personajes.js';
import { resumenDelAnio } from './calculo/resumen.js';
import { crearEjemplo } from './ejemplo.js';

const { conversaciones, ...opciones } = crearEjemplo();
const resumen = resumenDelAnio(conversaciones, opciones);
// Solo para la muestra: añadir #maratonista, #pregunton… a la dirección enseña esa personalidad.
const pedida = PERSONAJES[location.hash.slice(1)];
if (pedida) resumen.personalidad = { id: location.hash.slice(1), valor: pedida.valorDeMuestra };

createRoot(document.getElementById('root')).render(<Historia resumen={resumen} />);
