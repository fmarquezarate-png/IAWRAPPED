import { useEffect, useRef, useState } from 'react';
import Burbuja from '../historia/Burbuja.jsx';
import { plural } from '../historia/formato.js';

const FALLO = 'No hemos podido leer el archivo. Prueba en un ordenador o vuelve a descargarlo.';

export default function Inicio({ onEjemplo, onResumen }) {
  const [estado, setEstado] = useState({});
  const [encima, setEncima] = useState(false);
  const trabajador = useRef(null);
  useEffect(() => () => trabajador.current?.terminate(), []);

  const leer = (archivos) => {
    if (!archivos.length) return;
    trabajador.current?.terminate();
    const t = new Worker(new URL('../importadores/trabajador.js', import.meta.url), { type: 'module' });
    trabajador.current = t;
    setEstado({ leyendo: true });
    t.onerror = () => { t.terminate(); setEstado({ error: FALLO }); };
    t.onmessage = ({ data }) => {
      t.terminate();
      if (data.error) setEstado({ error: data.error });
      else if (data.resumenes.length === 1) onResumen(data.resumenes[0]);
      else setEstado({ resumenes: data.resumenes });
    };
    t.postMessage([...archivos]);
  };

  return (
    <main className="inicio">
      <h1>Tu año<br />con la IA</h1>
      <p className="entrada">Elige tus chats de Claude y mira cómo ha sido.</p>

      {estado.resumenes ? (
        <section className="anios">
          <h2>¿Qué año quieres ver?</h2>
          {estado.resumenes.map((r) => (
            <button key={r.anio} type="button" onClick={() => onResumen(r)}>
              <strong>{r.anio}</strong> {plural(r.mensajes, 'mensaje', 'mensajes')}
            </button>
          ))}
          <button type="button" className="enlace" onClick={() => setEstado({})}>Elegir otro archivo</button>
        </section>
      ) : (
        <label
          className={`elegir${encima ? ' encima' : ''}${estado.leyendo ? ' leyendo' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setEncima(true); }}
          onDragLeave={() => setEncima(false)}
          onDrop={(e) => { e.preventDefault(); setEncima(false); if (!estado.leyendo) leer(e.dataTransfer.files); }}
        >
          <Burbuja preserveAspectRatio="none" />
          <span className="puntos" aria-hidden="true"><i /><i /><i /></span>
          <span className="accion">{estado.leyendo ? 'Leyendo tus chats…' : 'Elegir mi archivo'}</span>
          <input
            type="file" accept=".zip,.json" multiple disabled={estado.leyendo}
            onChange={(e) => { leer(e.target.files); e.target.value = ''; }}
          />
        </label>
      )}

      <p className="aviso" role="alert">{estado.error}</p>
      <p className="solo-lector" role="status">{estado.leyendo ? 'Leyendo tus chats' : ''}</p>
      <button type="button" className="boton" onClick={onEjemplo}>Ver un ejemplo</button>

      <section>
        <h2>Tus chats no salen de aquí</h2>
        <p>El archivo se lee en tu navegador. No se sube ni se guarda: al cerrar la página, no queda nada.</p>
      </section>
      <section>
        <h2>Cómo conseguir tu archivo</h2>
        <ol>
          <li>En Claude, abre Ajustes, Privacidad y pide «Exportar datos».</li>
          <li>Te llegará un correo con un archivo que lista varias descargas.</li>
          <li>Descarga la que se llama <strong>conversations-000.zip</strong>. El enlace caduca a las 24 horas.</li>
          <li>Vuelve aquí y elígelo sin abrirlo.</li>
        </ol>
        <p>ChatGPT llegará pronto.</p>
      </section>
    </main>
  );
}
