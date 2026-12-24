import { useCallback, useEffect, useRef, useState } from 'react';
import Burbuja from './Burbuja.jsx';
import Apertura from './pantallas/Apertura.jsx';
import TuHora from './pantallas/TuHora.jsx';
import Personalidad from './pantallas/Personalidad.jsx';

// `sale`: punto del que nace la burbuja que lleva a la pantalla siguiente.
const TODAS = [
  { id: 'apertura', Pantalla: Apertura, sale: ['74%', '46%'] },
  { id: 'hora', Pantalla: TuHora, sale: ['50%', '54%'], hay: (r) => r.favorita },
  { id: 'personalidad', Pantalla: Personalidad, sale: ['50%', '40%'], hay: (r) => r.personalidad },
];
const MANTENER_MS = 220;

export default function Historia({ resumen }) {
  const pantallas = TODAS.filter((p) => !p.hay || p.hay(resumen));
  const [i, setI] = useState(0);
  const [destino, setDestino] = useState(null);
  const [pausa, setPausa] = useState(false);
  const [mantiene, setMantiene] = useState(false);
  const reloj = useRef(0);
  const mantuvo = useRef(false);
  const ultima = i === pantallas.length - 1;

  const ir = useCallback((n) => {
    // Si ya hay una burbuja creciendo, se da por llegada y se parte desde ahí.
    if (n < 0 || n >= pantallas.length) return;
    if (destino !== null || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDestino(null);
      setI(n);
    } else setDestino(n);
  }, [destino, pantallas.length]);

  const actual = destino ?? i;
  const avanzar = useCallback(() => ir(actual + 1), [ir, actual]);
  const volver = useCallback(() => ir(actual - 1), [ir, actual]);

  useEffect(() => {
    const tecla = (e) => {
      if (e.key === 'ArrowRight') avanzar();
      else if (e.key === 'ArrowLeft') volver();
      else if (e.key === ' ' && !e.target.closest?.('button')) { e.preventDefault(); setPausa((p) => !p); }
    };
    const oculta = () => { if (document.hidden) setPausa(true); };
    addEventListener('keydown', tecla);
    document.addEventListener('visibilitychange', oculta);
    return () => { removeEventListener('keydown', tecla); document.removeEventListener('visibilitychange', oculta); };
  }, [avanzar, volver]);
  useEffect(() => () => clearTimeout(reloj.current), []);

  const suelta = () => { clearTimeout(reloj.current); setMantiene(false); };
  const zona = (accion) => ({
    onPointerDown: () => {
      mantuvo.current = false;
      clearTimeout(reloj.current);
      reloj.current = setTimeout(() => { mantuvo.current = true; setMantiene(true); }, MANTENER_MS);
    },
    onPointerUp: suelta,
    onPointerLeave: suelta,
    onPointerCancel: suelta,
    onContextMenu: (e) => e.preventDefault(),
    onClick: () => { if (!mantuvo.current) accion(); mantuvo.current = false; },
  });

  const { id, Pantalla, sale } = pantallas[i];
  return (
    <main className={`marco p-${id}${pausa || mantiene ? ' en-pausa' : ''}`}>
      <h1 className="solo-lector">Tu {resumen.anio} con la IA</h1>
      <section className="pantalla" key={id} aria-live="polite"><Pantalla resumen={resumen} /></section>

      <button className="zona izquierda" aria-label="Pantalla anterior" disabled={actual === 0} {...zona(volver)} />
      <button className="zona derecha" aria-label="Pantalla siguiente" disabled={actual === pantallas.length - 1} {...zona(avanzar)} />

      <header className="mandos">
        <div className="progreso" role="img" aria-label={`Pantalla ${i + 1} de ${pantallas.length}`}>
          {pantallas.map((p, n) => (
            <span key={p.id} className={n < i ? 'hecha' : n === i ? 'ahora' : ''}>
              <i onAnimationEnd={() => { if (!ultima) avanzar(); }} />
            </span>
          ))}
        </div>
        <p>Ejemplo con datos inventados</p>
        <button className="pausa" aria-label={pausa ? 'Seguir' : 'Pausar'} onClick={() => setPausa(!pausa)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {pausa ? <path d="M7 4l13 8-13 8z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}
          </svg>
        </button>
      </header>

      {ultima && <button className="otra-vez" onClick={() => { setPausa(false); ir(0); }}>Ver otra vez</button>}

      {destino !== null && (
        <Burbuja
          className={`cambio c-${pantallas[destino].id}`}
          style={{ left: sale[0], top: sale[1] }}
          onAnimationEnd={() => { setI(destino); setDestino(null); }}
        />
      )}
    </main>
  );
}
