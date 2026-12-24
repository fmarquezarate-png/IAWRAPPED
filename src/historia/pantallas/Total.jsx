import { numero } from '../formato.js';

export default function Total({ resumen: { chats, mensajes, dias } }) {
  const cifras = [...String(chats)];
  return (
    <div className="total">
      <h2 className="titular">Os habéis visto mucho</h2>
      <p className="solo-lector">{numero(chats)} conversaciones</p>
      <div className="odometro" aria-hidden="true" style={{ '--cifras': cifras.length }}>
        {cifras.map((c, i) => (
          <span key={i} style={{ '--n': i }}>
            <i style={{ '--c': c }}>{Array.from({ length: 10 }, (_, d) => <b key={d}>{d}</b>)}</i>
          </span>
        ))}
      </div>
      <p className="detalle"><strong>Conversaciones</strong> con {numero(mensajes)} mensajes tuyos. Hablaste con la IA {numero(dias.activos)} de los {numero(dias.transcurridos)} días del año.</p>
    </div>
  );
}
