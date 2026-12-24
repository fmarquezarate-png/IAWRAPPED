import { BURBUJA } from './Burbuja.jsx';
import { PERSONAJES } from './personajes.js';

// Plumas o pelo: filas de burbujas que se solapan; primero las de abajo, para que asome el pico de las de encima.
const FILAS = [[3, 318], [4, 284], [5, 248], [5, 212], [4, 176]];
const CUERPO = FILAS.flatMap(([cuantas, y], fila) =>
  Array.from({ length: cuantas }, (_, i) => ({ x: 200 + (i - (cuantas - 1) / 2) * 46, y, tono: (i + fila) % 2 })));

function Forma({ x, y, r, espejo = 1, vuelta = 1, ...resto }) {
  return <path d={BURBUJA} transform={`translate(${x} ${y}) scale(${(espejo * r) / 46} ${(vuelta * r) / 46}) translate(-50 -47)`} {...resto} />;
}
const parejas = (pinta) => <>{pinta}<g transform="matrix(-1 0 0 1 400 0)">{pinta}</g></>;

const DETRAS = {
  maratonista: (c) => parejas(<><circle cx="104" cy="70" r="30" fill="#14110f" /><circle cx="104" cy="70" r="15" fill={c[1]} /></>),
  pregunton: (c) => parejas(<><ellipse cx="150" cy="38" rx="25" ry="66" fill="#14110f" /><ellipse cx="150" cy="40" rx="11" ry="46" fill={c[1]} /></>),
  arquitecto: () => parejas(<circle cx="98" cy="88" r="20" fill="#14110f" />),
  explorador: (c) => parejas(<><path d="M88 108 78 14l84 46z" fill="#14110f" /><path d="M98 80 94 38l38 21z" fill={c[0]} /></>),
};
const DELANTE = {
  maratonista: () => <><path d="M92 76q108-34 216 0l4 22q-112-34-224 0z" fill="#fff" /><path d="M91 83q109-34 218 0l1 7q-110-34-220 0z" fill="#2340ff" /></>,
  arquitecto: () => (
    <>
      <path d="M186 192h13v24h-13zM201 192h13v24h-13z" fill="#fff" />
      <path d="M112 76C112 14 150-8 200-8s88 22 88 84z" fill="#ffd60a" /><path d="M184-14h32v66h-32z" fill="#ffb800" /><path d="M92 70h216v16H92z" fill="#ffb800" />
    </>
  ),
  diplomatico: () => (
    <>
      <path d="M150-14h100v72H150z" fill="#14110f" /><path d="M150 32h100v14H150z" fill="#fff" /><path d="M118 54h164v13H118z" fill="#14110f" />
      <path d="M200 222l-44-24v48zM200 222l44-24v48z" fill="#ffd60a" /><circle cx="200" cy="222" r="11" fill="#fff" />
    </>
  ),
  explorador: () => <><path d="M126 200q74 34 148 0l6 24q-80 34-160 0z" fill="#ffd60a" /><path d="M236 224l34-8 14 56-30 6z" fill="#ffd60a" /></>,
};

export default function Retrato({ id }) {
  const { luna, plumas } = PERSONAJES[id];
  return (
    <svg className="retrato" viewBox="30 -30 340 422" aria-hidden="true">
      <circle className="luna" cx="200" cy="196" r="164" fill={luna} />
      <g>
        {CUERPO.map((p, i) => {
          const a = (i / CUERPO.length) * Math.PI * 2;
          return (
            <g key={i} className="pluma" style={{ '--n': i, '--dx': `${Math.sin(a) * 260}px`, '--dy': `${-Math.cos(a) * 260}px` }}>
              <Forma x={p.x} y={p.y} r={31} espejo={i % 2 ? 1 : -1} fill={plumas[p.tono]} />
            </g>
          );
        })}
      </g>
      <g className="patas"><Forma x={168} y={360} r={17} /><Forma x={232} y={360} r={17} espejo={-1} /></g>
      <g className="cara">
        {DETRAS[id]?.(plumas)}
        {/* En el búho, los picos de las burbujas de los ojos son las orejas */}
        <g className="contorno">
          {id === 'buho'
            ? <><Forma x={146} y={122} r={64} vuelta={-1} /><Forma x={254} y={122} r={64} espejo={-1} vuelta={-1} /></>
            : <><circle cx="146" cy="122" r="62" /><circle cx="254" cy="122" r="62" /></>}
        </g>
        <g className="ojos"><circle cx="146" cy="122" r="46" /><circle cx="254" cy="122" r="46" /></g>
        <g className="pupilas"><circle cx="154" cy="124" r="25" /><circle cx="246" cy="124" r="25" /></g>
        <g className="ojos"><circle cx="162" cy="114" r="8" /><circle cx="254" cy="114" r="8" /></g>
        {id === 'buho' || id === 'diplomatico'
          ? <path className="pico" d="M178 152h44c0 22-12 34-22 46-10-12-22-24-22-46z" />
          : <><ellipse cx="200" cy="178" rx="34" ry="24" fill="#fff" /><ellipse cx="200" cy="168" rx="15" ry="10" fill="#14110f" /></>}
        {DELANTE[id]?.()}
      </g>
    </svg>
  );
}
