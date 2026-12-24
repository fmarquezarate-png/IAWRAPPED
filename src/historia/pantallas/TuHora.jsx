import { BURBUJA } from '../Burbuja.jsx';
import { hora, numero } from '../formato.js';

const DENTRO = 80;
const LARGO = 130;
const PICO = 219; // grados a los que apunta el pico de la burbuja sin girar

export default function TuHora({ resumen: { porHora: mensajesPorHora, favorita } }) {
  const giro = favorita.hora * 15;
  // El encuadre se ajusta a las barras (y a sus números), apunten hacia donde apunten.
  const alturas = mensajesPorHora.map((m, h) => -Math.cos((h * Math.PI) / 12) * (DENTRO + (m / favorita.mensajes) * LARGO + (h % 6 ? 6 : 32)));
  const arriba = Math.min(-DENTRO, ...alturas);
  const alto = Math.max(DENTRO, ...alturas) - arriba;
  return (
    <div className="hora">
      <h2 className="titular">A las {hora(favorita.hora)} no hay quien te pare</h2>
      <svg className="reloj" viewBox={`-188 ${arriba} 376 ${alto}`} aria-hidden="true">
        {mensajesPorHora.map((m, h) => (
          <g key={h} transform={`rotate(${h * 15})`}>
            <rect
              className={h === favorita.hora ? 'barra maxima' : 'barra'}
              style={{ '--n': h }}
              x="-9" width="18" rx="4"
              y={-DENTRO - (m / favorita.mensajes) * LARGO}
              height={(m / favorita.mensajes) * LARGO}
            />
          </g>
        ))}
        {[0, 6, 12, 18].map((h) => {
          const a = (h * Math.PI) / 12;
          const r = DENTRO + (mensajesPorHora[h] / favorita.mensajes) * LARGO + 20; // justo al final de su barra
          return <text key={h} className="marca" x={Math.sin(a) * r} y={-Math.cos(a) * r}>{h}</text>;
        })}
        {/* La burbuja hace de aguja: su pico gira hasta la hora favorita */}
        <g transform={`rotate(${giro - PICO})`}>
          <g className="aguja"><path d={BURBUJA} transform="translate(-69 -65) scale(1.38)" /></g>
        </g>
        <text className="centro" y="4">{favorita.hora} h</text>
      </svg>
      <p className="detalle">
        {numero(favorita.mensajes)} mensajes entre las {hora(favorita.hora)} y las {hora((favorita.hora + 1) % 24)}. Es tu hora más activa del año.
      </p>
      <table className="solo-lector">
        <caption>Mensajes enviados en cada hora del día</caption>
        <tbody>
          {mensajesPorHora.map((m, h) => <tr key={h}><th scope="row">{hora(h)}</th><td>{numero(m)}</td></tr>)}
        </tbody>
      </table>
    </div>
  );
}
