import Burbuja from '../Burbuja.jsx';

export default function Apertura({ resumen }) {
  const cifras = [...String(resumen.anio)];
  const cero = cifras.indexOf('0');
  return (
    <div className="apertura">
      <p className="titular">Tu año<br />con la IA</p>
      <div className="cifras" aria-hidden="true">
        {cifras.map((c, i) => (
          <span key={i} className="cifra" style={{ '--n': i }}>
            {i === cero ? (
              <Burbuja className="cero" preserveAspectRatio="none">
                {[27, 50, 73].map((x, n) => (
                  <circle key={x} className="punto" style={{ '--n': n }} cx={x} cy="47" r="8" />
                ))}
              </Burbuja>
            ) : <b>{c}</b>}
          </span>
        ))}
      </div>
    </div>
  );
}
