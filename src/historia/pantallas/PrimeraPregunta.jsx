import Burbuja from '../Burbuja.jsx';
import { diaYMes, recortar } from '../formato.js';

export default function PrimeraPregunta({ resumen: { primera } }) {
  const texto = recortar(primera.texto, 130);
  const talla = texto.length < 40 ? 'corta' : texto.length < 80 ? 'media' : 'larga';
  return (
    <div className="primera">
      <h2 className="titular">Todo empezó el {diaYMes(primera.fecha)}</h2>
      <blockquote className={talla}>
        <Burbuja preserveAspectRatio="none" />
        <p>{texto}</p>
      </blockquote>
      <p className="detalle">Lo primero que le escribiste a {primera.ia} este año.</p>
    </div>
  );
}
