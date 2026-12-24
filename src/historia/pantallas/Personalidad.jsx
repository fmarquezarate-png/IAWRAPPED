import { BURBUJA } from '../Burbuja.jsx';
import { porcentaje } from '../formato.js';

// Plumas: filas de burbujas que se solapan; primero las de abajo, para que asome el pico de las de encima.
const FILAS = [[3, 318], [4, 284], [5, 248], [5, 212], [4, 176]];
const PLUMAS = FILAS.flatMap(([cuantas, y], fila) =>
  Array.from({ length: cuantas }, (_, i) => ({ x: 200 + (i - (cuantas - 1) / 2) * 46, y, clara: (i + fila) % 2 === 0 })));

function Forma({ x, y, r, espejo = 1, vuelta = 1 }) {
  return <path d={BURBUJA} transform={`translate(${x} ${y}) scale(${(espejo * r) / 46} ${(vuelta * r) / 46}) translate(-50 -47)`} />;
}

export default function Personalidad({ resumen: { personalidad } }) {
  return (
    <div className="personalidad">
      <svg className="buho" viewBox="30 0 340 392" aria-hidden="true">
        <circle className="luna" cx="200" cy="196" r="164" />
        <g className="plumas">
          {PLUMAS.map((p, i) => {
            const a = (i / PLUMAS.length) * Math.PI * 2;
            return (
              <g key={i} className={p.clara ? 'pluma clara' : 'pluma'}
                style={{ '--n': i, '--dx': `${Math.sin(a) * 260}px`, '--dy': `${-Math.cos(a) * 260}px` }}>
                <Forma x={p.x} y={p.y} r={31} espejo={i % 2 ? 1 : -1} />
              </g>
            );
          })}
        </g>
        <g className="patas"><Forma x={168} y={360} r={17} /><Forma x={232} y={360} r={17} espejo={-1} /></g>
        {/* Los picos de las burbujas de los ojos, hacia arriba, son las orejas */}
        <g className="cara">
          <g className="contorno"><Forma x={146} y={122} r={64} vuelta={-1} /><Forma x={254} y={122} r={64} espejo={-1} vuelta={-1} /></g>
          <g className="ojos"><circle cx="146" cy="122" r="46" /><circle cx="254" cy="122" r="46" /></g>
          <g className="pupilas"><circle cx="154" cy="124" r="25" /><circle cx="246" cy="124" r="25" /></g>
          <g className="brillo"><circle cx="162" cy="114" r="8" /><circle cx="254" cy="114" r="8" /></g>
          <path className="pico" d="M178 152h44c0 22-12 34-22 46-10-12-22-24-22-46z" />
        </g>
      </svg>
      <h2 className="titular">{personalidad.nombre}</h2>
      <p className="detalle">El {porcentaje(personalidad.noche)} de tus mensajes salieron entre las 22:00 y las 4:00.</p>
    </div>
  );
}
