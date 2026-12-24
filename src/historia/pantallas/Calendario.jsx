import { MESES, diaYMes, mayuscula, numero, plural } from '../formato.js';

export default function Calendario({ resumen: { mes, racha, calendario } }) {
  const tramo = racha.dias === 1 ? `el ${diaYMes(racha.desde)}` : `del ${diaYMes(racha.desde)} al ${diaYMes(racha.hasta)}`;
  return (
    <div className="calendario">
      <h2 className="titular">{mayuscula(MESES[mes.indice])} fue vuestro mes</h2>
      <div className="meses" aria-hidden="true">
        {calendario.map((dias, m) => (
          <div key={m} className="mes" style={{ '--n': m }}>
            <b>{MESES[m].slice(0, 3)}</b>
            {dias.map((estado, d) => <i key={d} className={estado} />)}
          </div>
        ))}
      </div>
      <p className="detalle">{plural(mes.mensajes, 'mensaje', 'mensajes')} en {MESES[mes.indice]}. En azul, tu mejor racha: <strong>{racha.dias === 1 ? '1 día' : `${numero(racha.dias)} días seguidos`}</strong>, {tramo}.</p>
    </div>
  );
}
