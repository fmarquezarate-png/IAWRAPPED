import Retrato from '../Retrato.jsx';
import { PERSONAJES } from '../personajes.js';
import { hora, numero } from '../formato.js';

export default function Resumen({ resumen: r }) {
  const datos = [
    ['Conversaciones', numero(r.chats)],
    ['Palabras', numero(r.palabras)],
    ['Mi hora', hora(r.favorita.hora)],
    ['Mejor racha', r.racha.dias === 1 ? '1 día' : `${numero(r.racha.dias)} días`],
    ...(r.temas.length ? [['Mi tema (aprox.)', r.temas[0].nombre]] : []),
  ];
  return (
    <div className="resumen">
      <article>
        <h2 className="titular">Mi {r.anio} con la IA</h2>
        <Retrato id={r.personalidad.id} />
        <p>{PERSONAJES[r.personalidad.id].nombre}</p>
        <dl>{datos.map(([que, cuanto]) => <div key={que}><dt>{que}</dt><dd>{cuanto}</dd></div>)}</dl>
      </article>
    </div>
  );
}
