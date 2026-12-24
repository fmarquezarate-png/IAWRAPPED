import { diaYMes, numero, plural } from '../formato.js';

const PLANTAS = 8;

export default function Construido({ resumen: { construido: { proyectos, cambios, record } } }) {
  const plantas = proyectos.slice(0, PLANTAS);
  return (
    <div className="construido">
      <h2 className="titular">Habéis construido {plural(proyectos.length, 'proyecto', 'proyectos')}</h2>
      {/* Un edificio: la base es el proyecto con más cambios y el ancho de cada planta es proporcional */}
      <ol className="edificio">
        {plantas.map((p, i) => {
          const ancho = (p.n / plantas[0].n) * 100;
          return (
            <li key={p.nombre} className={ancho > 45 ? 'ancha' : ''} style={{ '--n': i, '--ancho': `${ancho}%` }}>
              <i /><span><strong>{p.nombre}</strong> {numero(p.n)}</span>
            </li>
          );
        })}
      </ol>
      <p className="detalle">
        {plural(cambios, 'cambio guardado', 'cambios guardados')} en total. Día récord: {diaYMes(record.fecha)}, con {numero(record.n)}.
        {proyectos.length > PLANTAS && ` Aquí, los ${PLANTAS} con más cambios.`}
      </p>
    </div>
  );
}
