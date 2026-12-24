import { BURBUJA } from '../Burbuja.jsx';
import { porcentaje } from '../formato.js';

const MAYOR = 112;
const SITIOS = [[128, 236], [252, 84], [92, 60]];

export default function Reparto({ resumen: { ias } }) {
  const vistas = ias.slice(0, 3);
  const empate = Math.round(ias[0].parte * 100) === Math.round(ias[1].parte * 100);
  return (
    <div className="reparto">
      <h2 className="titular">{empate ? 'No sabes elegir' : `Tu favorita es ${ias[0].nombre}`}</h2>
      <svg viewBox="0 0 340 352" aria-hidden="true">
        {vistas.map((ia, i) => {
          const r = MAYOR * Math.sqrt(ia.parte / ias[0].parte); // el área representa los mensajes
          const [x, y] = SITIOS[i];
          const dentro = r > 58;
          return (
            <g key={ia.nombre} className={`ia ia-${i}`} style={{ '--dx': `${170 - x}px`, '--dy': `${180 - y}px`, '--n': i }}>
              <path d={BURBUJA} transform={`translate(${x} ${y}) scale(${((i % 2 ? -1 : 1) * r) / 46} ${r / 46}) translate(-50 -47)`} />
              <text className={dentro ? 'dentro' : 'fuera'} x={x} y={dentro ? y - 6 : y + r + 22} fontSize={dentro ? r * 0.44 : 24}>{porcentaje(ia.parte)}</text>
              <text className={dentro ? 'dentro nombre' : 'fuera nombre'} x={x} y={dentro ? y + r * 0.34 : y + r + 44} fontSize={dentro ? Math.max(15, r * 0.19) : 16}>{ia.nombre}</text>
            </g>
          );
        })}
      </svg>
      <ul className="solo-lector">{ias.map((ia) => <li key={ia.nombre}>{ia.nombre}: {porcentaje(ia.parte)}</li>)}</ul>
      <p className="detalle">Reparto de los mensajes que escribiste. El tamaño de cada burbuja es proporcional.</p>
    </div>
  );
}
