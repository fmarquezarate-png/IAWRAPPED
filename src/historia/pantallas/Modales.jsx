import { BURBUJA } from '../Burbuja.jsx';
import { numero } from '../formato.js';

export default function Modales({ resumen: { modales } }) {
  return (
    <div className="modales">
      <h2 className="titular">Con educación se llega lejos</h2>
      <svg viewBox="-10 -14 220 214" aria-hidden="true">
        <ellipse className="sombra" cx="100" cy="194" rx="66" ry="6" />
        <g className="reverencia">
          <path d={BURBUJA} transform="translate(0 -6) scale(2)" />
          <g className="ojos"><circle cx="72" cy="80" r="17" /><circle cx="128" cy="80" r="17" /></g>
          <g className="pupilas"><circle cx="76" cy="84" r="9" /><circle cx="124" cy="84" r="9" /></g>
          <path className="sonrisa" d="M78 116q22 20 44 0" />
        </g>
      </svg>
      <dl>
        <div><dt>por favor</dt><dd>{numero(modales.porFavor)}</dd></div>
        <div><dt>gracias</dt><dd>{numero(modales.gracias)}</dd></div>
      </dl>
    </div>
  );
}
