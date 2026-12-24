import { createRoot } from 'react-dom/client';
import '@fontsource-variable/anybody/wdth.css';
import './historia/historia.css';
import Historia from './historia/Historia.jsx';
import { resumenDelAnio } from './calculo/resumen.js';
import { EJEMPLO } from './ejemplo.js';

createRoot(document.getElementById('root')).render(<Historia resumen={resumenDelAnio(EJEMPLO)} />);
