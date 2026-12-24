import Burbuja from '../Burbuja.jsx';
import { porcentaje } from '../formato.js';

export default function Temas({ resumen: { temas } }) {
  const [primero, ...resto] = temas.slice(0, 5);
  return (
    <div className="temas">
      <h2 className="titular">Tu tema estrella</h2>
      <ol>
        <li className="primero">
          <Burbuja preserveAspectRatio="none" />
          <span><strong>{primero.nombre}</strong><small>{porcentaje(primero.parte)} de tus chats</small></span>
        </li>
        {resto.map((t, i) => (
          <li key={t.nombre} style={{ '--n': resto.length - 1 - i }}><b aria-hidden="true">{i + 2}</b><strong>{t.nombre}</strong><small>{porcentaje(t.parte)}</small></li>
        ))}
      </ol>
      <p className="detalle">Aprox.: lo deducimos por las palabras de cada chat.</p>
    </div>
  );
}
