{
const $ = (id) => document.getElementById(id);
// Únicos campos cuyo valor se enseña, y solo si está en la lista: dicen quién habla o de qué tipo es el mensaje.
const CAMPOS = new Set(['role', 'sender', 'type', 'subtype', 'content_type', 'kind', 'origin']);
const VALORES = new Set('user human assistant system tool text code image document image_asset_pointer multimodal_text thoughts thinking redacted_thinking reasoning_recap tool_use tool_result execution_output tether_quote tether_browsing_display user_editable_context model_editable_context message result summary init event progress stream_event control_request control_response queue-operation attachment file-history-snapshot compact_boundary env_manager_log tool_progress tool_use_summary keep_alive success error base64 task-notification channel peer'.split(' '));
// Dentro de estos campos, las claves las pone cada conversación: no se mira.
const CERRADOS = new Set(['input', 'args', 'arguments', 'structured_content', 'display_content', 'toolUseResult', 'tool_use_result', 'env', 'environment_variables', 'trackedFileBackups', 'input_schema']);
// Palabras que pueden enseñarse de las rutas. Lo demás puede llevar datos personales.
const RUTAS = new Set('conversations conversation users user projects memories chat message_feedback shared_conversations user_settings export_manifest light_metadata design_chats model_comparisons claude_code_cloud claude_code sessions session events event messages message transcript transcripts metadata index manifest data threads'.split(' '));
const MAX_CAMPOS = 80;
const MAX_FONDO = 14;
const POR_GRUPO = 5;

const clave = (k) => (/^[a-z][a-z_]{0,39}$/i.test(k) ? k : '<clave variable>');
function tipoTexto(v, largo, k) {
  if (CAMPOS.has(k)) return VALORES.has(v) ? `"${v}"` : 'otro valor';
  if (/^\d{4}-\d\d-\d\dT[\d:.]+(Z|[+-]\d\d:\d\d)$/.test(v)) return 'fecha ISO';
  if (/^[\da-f]{8}-[\da-f-]{27}$/i.test(v)) return 'identificador';
  return largo ? 'texto' : 'texto vacío';
}
const nuevo = () => ({ tipos: new Set(), campos: new Map(), lista: null, objetos: 0, diccionario: false });

// Lee JSON a trozos y apunta solo su forma: nunca guarda más de 64 letras de un texto. Vale también para una lista de JSON por líneas.
class Mirador {
  constructor(raiz) { this.raiz = raiz; this.pila = []; this.raices = 0; this.elementos = 0; this.k = ''; this.espera = 'valor'; this.modo = 0; this.trozo = ''; this.largo = 0; this.escape = false; }
  mal() { throw new SyntaxError('JSON'); }
  // Nodo donde se apunta el valor que empieza ahora.
  destino() {
    const p = this.pila.at(-1);
    if (!p) { this.raices++; return this.raiz; }
    if (p.arr) { if (this.pila.length === 1) this.elementos++; return p.n && (p.n.lista ??= nuevo()); }
    return p.hijo;
  }
  valor(tipo) { const n = this.destino(); n?.tipos.add(tipo); this.espera = 'fin'; }
  abrir(arr) {
    let n = this.destino();
    const k = this.k;
    if (n) { if (arr) n.lista ??= nuevo(); else n.objetos++; }
    if ((!arr && CERRADOS.has(k)) || this.pila.length >= MAX_FONDO) n = null;
    this.pila.push({ n, arr, k, hijo: null });
    this.espera = arr ? 'valor?' : 'clave?';
  }
  cerrar(arr) {
    const p = this.pila.pop();
    if (!p || p.arr !== arr || this.espera === 'dos puntos') this.mal();
    this.k = this.pila.at(-1)?.k ?? ''; this.espera = 'fin';
  }
  finTexto() {
    this.modo = 0;
    if (this.espera.startsWith('clave')) {
      const p = this.pila.at(-1), s = this.largo > 40 ? '<clave variable>' : clave(this.trozo);
      this.k = this.largo > 40 ? '' : this.trozo; p.hijo = null;
      if (p.n) {
        let f = p.n.campos.get(s);
        if (!f && p.n.campos.size < MAX_CAMPOS) p.n.campos.set(s, f = { veces: 0, nodo: nuevo() });
        if (f) { f.veces++; p.hijo = f.nodo; } else p.n.diccionario = true;
      }
      this.espera = 'dos puntos';
    } else this.valor(tipoTexto(this.trozo, this.largo, this.k));
  }
  finSuelto() {
    const s = this.trozo; this.modo = 0;
    if (s === 'null') this.valor('null');
    else if (s === 'true' || s === 'false') this.valor('sí/no');
    else if (/^-?\d+$/.test(s)) this.valor('número entero');
    else if (/^-?\d[\d.eE+-]*$/.test(s)) this.valor('número con decimales');
    else this.mal();
  }
  leer(t) {
    for (let i = 0; i < t.length; i++) {
      if (this.modo === 1) {
        const desde = i;
        for (; i < t.length; i++) {
          if (this.escape) { this.escape = false; continue; }
          const c = t.charCodeAt(i);
          if (c === 92) this.escape = true; else if (c === 34) break;
        }
        if (this.trozo.length < 64) this.trozo += t.slice(desde, Math.min(i, desde + 64 - this.trozo.length));
        this.largo += i - desde;
        if (i < t.length) this.finTexto();
        continue;
      }
      const c = t[i];
      if (this.modo === 2) {
        if (/[\w.+-]/.test(c)) { if (this.trozo.length < 64) this.trozo += c; continue; }
        this.finSuelto();
      }
      if (c === ' ' || c === '\n' || c === '\r' || c === '\t' || c === '\uFEFF') continue;
      if (!this.pila.length && this.espera === 'fin') this.espera = 'valor';
      const e = this.espera, pideValor = e.startsWith('valor');
      if (c === '"') { if (!pideValor && !e.startsWith('clave')) this.mal(); this.modo = 1; this.trozo = ''; this.largo = 0; }
      else if (c === '{' && pideValor) this.abrir(false);
      else if (c === '[' && pideValor) this.abrir(true);
      else if (c === '}' && (e === 'fin' || e === 'clave?')) this.cerrar(false);
      else if (c === ']' && (e === 'fin' || e === 'valor?')) this.cerrar(true);
      else if (c === ',' && e === 'fin' && this.pila.length) { const p = this.pila.at(-1); this.k = p.k; this.espera = p.arr ? 'valor' : 'clave'; }
      else if (c === ':' && e === 'dos puntos') this.espera = 'valor';
      else if (pideValor && /[\w-]/.test(c)) { this.modo = 2; this.trozo = c; }
      else this.mal();
    }
  }
  acabar() { if (this.modo === 2) this.finSuelto(); if (this.pila.length || this.modo || !this.raices) this.mal(); }
}

function pintar(n, sangria, lineas) {
  const p = '  '.repeat(sangria);
  // Demasiados campos distintos: es un diccionario, no una estructura fija.
  if (n.diccionario) lineas.push(`${p}(diccionario con claves variables)`);
  else for (const [c, { veces, nodo }] of n.campos) {
    const partes = [...nodo.tipos];
    if (nodo.objetos) partes.push('objeto');
    if (nodo.lista) partes.push('lista');
    lineas.push(`${p}${c}: ${partes.join(' | ')}${veces < n.objetos ? ' (a veces)' : ''}`);
    pintar(nodo, sangria + 1, lineas);
  }
  if (n.lista) {
    const t = [...n.lista.tipos]; if (n.lista.objetos) t.push('objeto');
    lineas.push(`${p}[cada elemento]: ${t.join(' | ') || 'vacía'}`);
    pintar(n.lista, sangria + 1, lineas);
  }
}

const u64 = (d, p) => Number(d.getBigUint64(p, true));
async function abrirZip(f) {
  const base = Math.max(0, f.size - 65557 - 20), cola = new DataView(await f.slice(base).arrayBuffer());
  let e = cola.byteLength - 22;
  while (e >= 0 && cola.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('No parece un ZIP completo. Vuelve a descargarlo.');
  let largo = cola.getUint32(e + 12, true), inicio = cola.getUint32(e + 16, true);
  // ZIP64: el formato para archivos enormes guarda los tamaños aparte.
  if (e >= 20 && cola.getUint32(e - 20, true) === 0x07064b50) {
    const en = u64(cola, e - 12), g = new DataView(await f.slice(en, en + 56).arrayBuffer());
    if (g.byteLength < 56 || g.getUint32(0, true) !== 0x06064b50) throw new Error('No parece un ZIP completo. Vuelve a descargarlo.');
    largo = u64(g, 40); inicio = u64(g, 48);
  }
  const dir = await f.slice(inicio, inicio + largo).arrayBuffer(), d = new DataView(dir);
  if (dir.byteLength < largo) throw new Error('No parece un ZIP completo. Vuelve a descargarlo.');
  const entradas = [];
  for (let p = 0; p + 46 <= largo && d.getUint32(p, true) === 0x02014b50;) {
    const n = d.getUint16(p + 28, true), extra = d.getUint16(p + 30, true);
    const x = { metodo: d.getUint16(p + 10, true), comprimido: d.getUint32(p + 20, true), tam: d.getUint32(p + 24, true), en: d.getUint32(p + 42, true), nombre: new TextDecoder().decode(new Uint8Array(dir, p + 46, n)) };
    for (let q = p + 46 + n, fin = q + extra; q + 4 <= fin; q += 4 + d.getUint16(q + 2, true)) {
      if (d.getUint16(q, true) !== 1) continue;
      let r = q + 4;
      for (const c of ['tam', 'comprimido', 'en']) if (x[c] === 0xffffffff) { x[c] = u64(d, r); r += 8; }
    }
    entradas.push(x);
    p += 46 + n + extra + d.getUint16(p + 32, true);
  }
  return entradas;
}
async function trozos(f, x) {
  const c = new DataView(await f.slice(x.en, x.en + 30).arrayBuffer());
  const desde = x.en + 30 + c.getUint16(26, true) + c.getUint16(28, true), b = f.slice(desde, desde + x.comprimido).stream();
  if (x.metodo === 0) return b;
  if (x.metodo !== 8) throw new Error('El ZIP usa una compresión que no conozco.');
  return b.pipeThrough(new DecompressionStream('deflate-raw'));
}
async function mirar(flujo, raiz, total) {
  const m = new Mirador(raiz), lector = flujo.getReader(), letras = new TextDecoder();
  let leido = 0, aviso = 0;
  try {
    for (;;) {
      const { done, value } = await lector.read();
      if (done) break;
      m.leer(letras.decode(value, { stream: true })); leido += value.length;
      if (performance.now() - aviso > 200) {
        aviso = performance.now();
        $('estado').textContent = `Leyendo… ${Math.round(leido / 1e6)} MB${total ? ` de ${Math.round(total / 1e6)}` : ''}`;
        await new Promise((si) => setTimeout(si));
      }
    }
    m.leer(letras.decode()); m.acabar();
    return m;
  } catch (err) { lector.cancel().catch(() => {}); if (err instanceof SyntaxError || err instanceof TypeError) return null; throw err; }
}

const seguro = (ruta) => ruta.split('/').map((s) => {
  const [, b, ext] = /^(.*?)(\.[a-z]{2,6})?$/i.exec(s), sin = b.toLowerCase().replace(/[-_]?\d{1,4}$/, '');
  return (RUTAS.has(sin) ? sin : '<nombre>') + (ext?.toLowerCase() ?? '');
}).join('/');

async function comprobar(f) {
  const lineas = ['FORMATO DE LA EXPORTACIÓN (sin contenido)'];
  const contar = async (titulo, lista) => {
    const raiz = nuevo(); let raices = 0, elementos = 0, malos = 0, bien = 0;
    for (const [flujo, tam] of lista) {
      const m = await mirar(await flujo(), raiz, tam);
      if (m) { bien++; raices += m.raices; elementos += m.elementos; } else malos++;
    }
    lineas.push('', `== ${titulo}`);
    if (malos) lineas.push(`(${malos} no se pueden leer como JSON)`);
    if (!bien) return;
    const que = [raiz.lista && `lista, ${elementos} elementos`, raiz.objetos && (raices > bien ? `${raices} objetos, uno por línea` : 'objeto')].filter(Boolean).join(' | ');
    lineas.push(`(${que || 'valor suelto'})`);
    pintar(raiz, 0, lineas);
  };
  if (/\.(jsonl?|ndjson)$/i.test(f.name)) await contar(seguro(f.name), [[async () => f.stream(), f.size]]);
  else {
    const entradas = (await abrirZip(f)).filter((x) => !x.nombre.endsWith('/')), ext = new Map(), grupos = new Map();
    for (const x of entradas) {
      const t = /\.(jsonl?|ndjson|html|txt|md|csv|zip|gz|png|jpe?g|webp|pdf|wav|dat)$/i.exec(x.nombre)?.[1].toLowerCase() ?? 'otros';
      ext.set(t, (ext.get(t) ?? 0) + 1);
      if (/^(jsonl?|ndjson)$/.test(t)) { const g = seguro(x.nombre); if (!grupos.has(g)) grupos.set(g, []); grupos.get(g).push(x); }
    }
    lineas.push(`Archivos: ${[...ext].map(([x, n]) => `${n} ${x}`).join(', ')}`);
    if (!grupos.size) throw new Error(`En este ZIP no hay ningún JSON. Contiene: ${[...ext].map(([x, n]) => `${n} ${x}`).join(', ') || 'nada'}.`);
    for (const [g, xs] of grupos) {
      const mb = Math.max(...xs.map((x) => x.tam)) / 1e6;
      const muestra = xs.slice(0, POR_GRUPO);
      await contar(`${g} · ${xs.length} archivo${xs.length > 1 ? 's' : ''}, el mayor de ${mb < 1 ? 'menos de 1' : Math.round(mb)} MB${xs.length > muestra.length ? ` (mirados ${muestra.length})` : ''}`, muestra.map((x) => [() => trozos(f, x), x.tam]));
    }
  }
  return lineas.join('\n');
}

$('archivo').addEventListener('change', async (e) => {
  const f = e.target.files[0]; if (!f) return;
  e.target.disabled = true;
  $('salida').hidden = true; $('copiar').textContent = 'Copiar resultado'; $('estado').textContent = 'Leyendo el archivo…';
  try { $('texto').textContent = await comprobar(f); $('salida').hidden = false; $('estado').textContent = 'Listo.'; }
  catch (err) { $('estado').textContent = err.name === 'Error' ? err.message : 'No he podido leer el archivo. Vuelve a descargarlo o prueba con otro navegador.'; }
  e.target.disabled = false;
});
$('copiar').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('texto').textContent); $('copiar').textContent = 'Copiado'; }
  catch { getSelection().selectAllChildren($('texto')); $('copiar').textContent = 'Seleccionado: cópialo a mano'; }
});
}
