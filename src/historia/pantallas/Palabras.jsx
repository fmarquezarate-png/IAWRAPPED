import { numero, plural } from '../formato.js';

const ANCHO = 300;
const ALTO = 25;

export default function Palabras({ resumen: { palabras, paginas } }) {
  // Cada burbuja vale lo mismo; se elige un valor redondo para que salgan 14 como mucho.
  const vale = [1, 2, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000].find((v) => paginas / v <= 14) ?? Math.ceil(paginas / 14);
  const cuantas = Math.max(1, Math.round(paginas / vale));
  const alto = cuantas * ALTO + 8;
  return (
    <div className="palabras">
      <h2 className="titular">Escribiste {numero(palabras)} palabras</h2>
      <svg viewBox={`0 0 ${ANCHO} ${Math.max(alto, 210)}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        {Array.from({ length: cuantas }, (_, i) => {
          const y = Math.max(alto, 210) - 8 - (i + 1) * ALTO;
          const izquierda = i % 2 === 0;
          return (
            <g key={i} className={izquierda ? 'hoja' : 'hoja respuesta'} style={{ '--n': i }}>
              <path
                transform={`translate(${izquierda ? 0 : ANCHO} ${y}) scale(${izquierda ? 1 : -1} 1)`}
                d={`M11 0h${238 - (i % 3) * 14}a11 11 0 0 1 0 22H18L4 29l3-9A11 11 0 0 1 11 0z`}
              />
            </g>
          );
        })}
      </svg>
      <p className="detalle">Da para un libro de {plural(paginas, 'página', 'páginas')}, aprox. Cada burbuja {vale === 1 ? 'es 1 página' : `son ${numero(vale)} páginas`}.</p>
    </div>
  );
}
