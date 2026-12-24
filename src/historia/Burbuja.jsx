// La forma única de todo el resumen. Ocupa 100 × 100, centrada en 50,47; el pico sale abajo a la izquierda.
export const BURBUJA = 'M50 4C78 4 96 21 96 47S78 90 50 90c-5 0-10-.6-14.5-1.8L12 99l5-21C8.5 70 4 59.5 4 47 4 21 22 4 50 4z';

export default function Burbuja({ children, ...resto }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" {...resto}>
      <path d={BURBUJA} fill="currentColor" />
      {children}
    </svg>
  );
}
