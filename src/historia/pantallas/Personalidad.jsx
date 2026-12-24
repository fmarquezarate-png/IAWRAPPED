import Retrato from '../Retrato.jsx';
import { PERSONAJES } from '../personajes.js';

export default function Personalidad({ resumen: { personalidad: { id, valor } } }) {
  const { nombre, motivo } = PERSONAJES[id];
  return (
    <div className="personalidad">
      <Retrato id={id} />
      <h2 className="titular">{nombre}</h2>
      <p className="detalle">{motivo(valor)}</p>
    </div>
  );
}
