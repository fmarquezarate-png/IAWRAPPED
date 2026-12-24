import { useEffect, useRef, useState } from 'react';
import Burbuja from '../historia/Burbuja.jsx';
import { plural } from '../historia/formato.js';

const FALLO = 'No hemos podido leer el archivo. Prueba en un ordenador o vuelve a descargarlo.';
const NADA = { archivos: [], chats: [], proyectos: 0, resumenes: [] };

/** `carga` vive en App para que, al salir de la historia, sigan aquí los archivos ya leídos. */
export const SIN_CARGA = NADA;

export default function Inicio({ carga, onCarga, onEjemplo, onResumen }) {
  const [leyendo, setLeyendo] = useState(false);
  const [avisos, setAvisos] = useState([]);
  const [encima, setEncima] = useState(false);
  const trabajador = useRef(null);
  useEffect(() => () => trabajador.current?.terminate(), []);

  const leer = (nuevos) => {
    if (!nuevos.length || leyendo) return;
    const archivos = [...carga.archivos, ...nuevos];
    const t = new Worker(new URL('../importadores/trabajador.js', import.meta.url), { type: 'module' });
    trabajador.current = t;
    setLeyendo(true);
    setAvisos([]);
    const acabar = (textos) => { t.terminate(); setLeyendo(false); setAvisos([...new Set(textos)]); };
    t.onerror = () => acabar([FALLO]);
    t.onmessage = ({ data: { errores, chats, proyectos, resumenes } }) => {
      const buenos = archivos.filter((_, i) => !errores[i]);
      const textos = errores.filter(Boolean);
      const vale = resumenes.length > 0 || proyectos > 0;
      if (buenos.length && !vale) textos.push('No hay ningún mensaje tuyo en este archivo.');
      onCarga(vale ? { archivos: buenos, chats, proyectos, resumenes } : NADA);
      acabar(textos);
    };
    t.postMessage(archivos);
  };

  const listo = carga.archivos.length > 0;
  const entrada = (
    <input
      type="file" accept=".zip,.json" multiple disabled={leyendo}
      onChange={(e) => { leer([...e.target.files]); e.target.value = ''; }}
    />
  );
  return (
    <main
      className={`inicio${encima ? ' encima' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setEncima(true); }}
      onDragLeave={() => setEncima(false)}
      onDrop={(e) => { e.preventDefault(); setEncima(false); leer([...e.dataTransfer.files]); }}
    >
      <h1>Tu año<br />con la IA</h1>
      <p className="entrada">Junta tus chats en un solo resumen y mira para qué la usas.</p>

      {listo ? (
        <section className="listo">
          <h2>Ya tenemos</h2>
          <ul>
            {carga.chats.map(([ia, n]) => <li key={ia}><strong>{ia}</strong> {plural(n, 'conversación', 'conversaciones')}</li>)}
            {carga.proyectos > 0 && <li><strong>Construido</strong> {plural(carga.proyectos, 'proyecto', 'proyectos')}</li>}
          </ul>
          {!carga.resumenes.length && <p>Añade ahora tus chats para ver el resumen.</p>}
          <label className={`otro${leyendo ? ' leyendo' : ''}`}>{leyendo ? 'Leyendo tus chats…' : 'Añadir otro archivo'}{entrada}</label>
          {carga.resumenes.length > 1 && <h2>¿Qué año quieres ver?</h2>}
          {carga.resumenes.map((r) => (
            <button key={r.anio} type="button" className="anio" disabled={leyendo} onClick={() => onResumen(r)}>
              <strong>Ver mi {r.anio}</strong> {plural(r.mensajes, 'mensaje', 'mensajes')}
            </button>
          ))}
          <button type="button" className="enlace" disabled={leyendo} onClick={() => { onCarga(NADA); setAvisos([]); }}>Empezar de cero</button>
        </section>
      ) : (
        <label className={`elegir${leyendo ? ' leyendo' : ''}`}>
          <Burbuja preserveAspectRatio="none" />
          <span className="puntos" aria-hidden="true"><i /><i /><i /></span>
          <span className="accion">{leyendo ? 'Leyendo tus chats…' : 'Elegir mis archivos'}</span>
          {entrada}
        </label>
      )}

      <div role="alert">{avisos.map((a) => <p key={a} className="aviso">{a}</p>)}</div>
      <p className="solo-lector" role="status">{leyendo ? 'Leyendo tus chats' : ''}</p>
      {!listo && <button type="button" className="boton" onClick={onEjemplo}>Ver un ejemplo</button>}

      <section>
        <h2>Tus chats no salen de aquí</h2>
        <p>Los archivos se leen en tu navegador. No se suben ni se guardan: al cerrar la página, no queda nada.</p>
      </section>
      <section>
        <h2>Cómo conseguir tus archivos</h2>
        <ol>
          <li>En Claude, abre Ajustes, Privacidad y pide «Exportar datos».</li>
          <li>Te llegará un correo con un archivo que lista varias descargas.</li>
          <li>Descarga la que se llama <strong>conversations-000.zip</strong>. El enlace caduca a las 24 horas.</li>
          <li>Vuelve aquí y elígelo sin abrirlo.</li>
        </ol>
        <h3>¿Usas Claude Code en tu ordenador?</h3>
        <ol>
          <li>Abre la carpeta <strong>%USERPROFILE%\.claude</strong> en Windows o <strong>~/.claude</strong> en Mac.</li>
          <li>Comprime en un ZIP solo la carpeta <strong>projects</strong>. El resto no hace falta y puede llevar claves.</li>
          <li>Añádelo aquí. Lo normal es que solo guarde los últimos 30 días.</li>
        </ol>
        <p>ChatGPT llegará pronto y podrás sumarlo al mismo resumen.</p>
      </section>
    </main>
  );
}
