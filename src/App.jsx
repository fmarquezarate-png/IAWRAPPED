import { useState } from 'react';
import Historia from './historia/Historia.jsx';
import Inicio, { SIN_CARGA } from './inicio/Inicio.jsx';
import { PERSONAJES } from './historia/personajes.js';
import { diaYMes } from './historia/formato.js';
import { resumenDelAnio } from './calculo/resumen.js';
import { crearEjemplo } from './ejemplo.js';

function ejemplo() {
  const { conversaciones, ...opciones } = crearEjemplo();
  const resumen = resumenDelAnio(conversaciones, opciones);
  // Solo en el ejemplo: añadir #maratonista, #pregunton… a la dirección enseña esa personalidad.
  const id = location.hash.slice(1);
  if (PERSONAJES[id]) resumen.personalidad = { id, valor: PERSONAJES[id].valorDeMuestra };
  return resumen;
}

export default function App() {
  const [vista, setVista] = useState(null);
  const [carga, setCarga] = useState(SIN_CARGA);
  if (vista) return <Historia {...vista} onSalir={() => setVista(null)} />;
  return (
    <Inicio
      carga={carga}
      onCarga={setCarga}
      onEjemplo={() => setVista({ resumen: ejemplo(), etiqueta: 'Ejemplo con datos inventados' })}
      onResumen={(resumen) => setVista({ resumen, etiqueta: `Del 1 de enero al ${diaYMes(resumen.hasta)}` })}
    />
  );
}
