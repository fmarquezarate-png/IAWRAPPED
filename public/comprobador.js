{
const $ = (id) => document.getElementById(id);
const MAXIMO = 500e6;
// Únicos campos cuyo valor se enseña, y solo si está en la lista: dicen quién habla o de qué tipo es el mensaje.
const CAMPOS = new Set(['role', 'sender', 'type', 'content_type']);
const VALORES = new Set('user human assistant system tool text code image image_asset_pointer multimodal_text thoughts thinking reasoning_recap tool_use tool_result execution_output tether_quote tether_browsing_display user_editable_context model_editable_context'.split(' '));
// Dentro de estos campos, las claves las pone cada conversación: no se mira.
const CERRADOS = new Set(['input', 'args', 'arguments', 'structured_content', 'display_content']);

const clave = (k) => (/^[a-z][a-z_]{0,39}$/i.test(k) ? k : '<clave variable>');
function tipo(v, k) {
  if (v === null) return 'null';
  if (typeof v !== 'string') return typeof v === 'number' ? (Number.isInteger(v) ? 'número entero' : 'número con decimales') : 'sí/no';
  if (CAMPOS.has(k)) return VALORES.has(v) ? `"${v}"` : 'otro valor';
  if (/^\d{4}-\d\d-\d\dT[\d:.]+(Z|[+-]\d\d:\d\d)$/.test(v)) return 'fecha ISO';
  if (/^[\da-f]{8}-[\da-f-]{27}$/i.test(v)) return 'identificador';
  return v ? 'texto' : 'texto vacío';
}
const nuevo = () => ({ tipos: new Map(), campos: new Map(), lista: null, objetos: 0 });
function mirar(v, n, k) {
  if (Array.isArray(v)) { n.lista ??= nuevo(); for (const x of v) mirar(x, n.lista, k); return; }
  if (v && typeof v === 'object') {
    n.objetos++;
    if (CERRADOS.has(k)) return;
    for (const [c, x] of Object.entries(v)) {
      const s = clave(c);
      if (!n.campos.has(s)) n.campos.set(s, { veces: 0, nodo: nuevo() });
      const f = n.campos.get(s); f.veces++; mirar(x, f.nodo, c);
    }
    return;
  }
  const t = tipo(v, k); n.tipos.set(t, (n.tipos.get(t) ?? 0) + 1);
}
function pintar(n, sangria, lineas) {
  const p = '  '.repeat(sangria);
  // Más de 80 campos distintos: es un diccionario, no una estructura fija.
  if (n.campos.size > 80) lineas.push(`${p}(diccionario con claves variables)`);
  else for (const [c, { veces, nodo }] of n.campos) {
    const partes = [...nodo.tipos.keys()];
    if (nodo.objetos) partes.push('objeto');
    if (nodo.lista) partes.push('lista');
    lineas.push(`${p}${c}: ${partes.join(' | ')}${veces < n.objetos ? ' (a veces)' : ''}`);
    pintar(nodo, sangria + 1, lineas);
  }
  if (n.lista) {
    const t = [...n.lista.tipos.keys()]; if (n.lista.objetos) t.push('objeto');
    lineas.push(`${p}[cada elemento]: ${t.join(' | ') || 'vacía'}`);
    pintar(n.lista, sangria + 1, lineas);
  }
}

async function abrirZip(f) {
  const cola = new DataView(await f.slice(Math.max(0, f.size - 65557)).arrayBuffer());
  let e = cola.byteLength - 22;
  while (e >= 0 && cola.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('No parece un ZIP completo. Vuelve a descargarlo.');
  const inicio = cola.getUint32(e + 16, true), cuantos = cola.getUint16(e + 10, true);
  if (inicio === 0xffffffff || cuantos === 0xffff) throw new Error('El ZIP es demasiado grande para este comprobador. Descomprímelo y elige el archivo conversations.json.');
  const largo = cola.getUint32(e + 12, true), dir = await f.slice(inicio, inicio + largo).arrayBuffer(), d = new DataView(dir);
  const entradas = [];
  for (let p = 0; p + 46 <= largo && d.getUint32(p, true) === 0x02014b50;) {
    const n = d.getUint16(p + 28, true);
    entradas.push({ metodo: d.getUint16(p + 10, true), comprimido: d.getUint32(p + 20, true), tam: d.getUint32(p + 24, true), en: d.getUint32(p + 42, true), nombre: new TextDecoder().decode(new Uint8Array(dir, p + 46, n)) });
    p += 46 + n + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
  }
  return entradas;
}
async function leer(f, x) {
  if (x.tam > MAXIMO) throw new Error('Un archivo del ZIP es demasiado grande para leerlo aquí.');
  const c = new DataView(await f.slice(x.en, x.en + 30).arrayBuffer());
  const desde = x.en + 30 + c.getUint16(26, true) + c.getUint16(28, true), trozo = f.slice(desde, desde + x.comprimido);
  if (x.metodo === 0) return trozo.text();
  if (x.metodo !== 8) throw new Error('El ZIP usa una compresión que no conozco.');
  // Se cuenta lo descomprimido de verdad, por si el ZIP miente sobre su tamaño.
  const lector = trozo.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), dec = new TextDecoder();
  let texto = '', total = 0;
  for (;;) {
    const { done, value } = await lector.read();
    if (done) return texto + dec.decode();
    if ((total += value.length) > MAXIMO) { lector.cancel(); throw new Error('Un archivo del ZIP es demasiado grande para leerlo aquí.'); }
    texto += dec.decode(value, { stream: true });
  }
}
// Los nombres de archivo pueden llevar datos personales: solo se enseñan los que siguen un patrón conocido.
const nombre = (r) => {
  const b = r.split('/').pop();
  return /^(conversations|users?|projects|memories|chat|message_feedback|shared_conversations|user_settings|export_manifest|light_metadata|design_chats|model_comparisons)([-_]?\d{1,4})?\.json$/.test(b) ? b : 'otro.json';
};

async function comprobar(f) {
  const lineas = ['FORMATO DE LA EXPORTACIÓN (sin contenido)'];
  const examinar = (titulo, texto) => {
    let datos;
    try { datos = JSON.parse(texto.replace(/^\uFEFF/, '')); } catch { lineas.push('', `${titulo}: no es un JSON válido`); return; }
    const n = nuevo(); mirar(datos, n, '');
    lineas.push('', `== ${titulo} · ${Array.isArray(datos) ? `lista de ${datos.length}` : 'objeto'}`);
    pintar(n, 0, lineas);
  };
  if (/\.json$/i.test(f.name)) {
    if (f.size > MAXIMO) throw new Error('El archivo es demasiado grande para leerlo aquí.');
    examinar(nombre(f.name), await f.text());
  } else {
    const entradas = await abrirZip(f), ext = new Map();
    for (const { nombre: r } of entradas) if (!r.endsWith('/')) { const x = /\.(json|html|txt|csv|zip|png|jpe?g|webp|pdf|wav|dat)$/i.exec(r)?.[1].toLowerCase() ?? 'otros'; ext.set(x, (ext.get(x) ?? 0) + 1); }
    lineas.push(`Archivos: ${[...ext].map(([x, n]) => `${n} ${x}`).join(', ')}`);
    const json = entradas.filter((x) => /\.json$/i.test(x.nombre));
    if (!json.length) throw new Error('En este ZIP no hay ningún JSON. Comprueba que es la exportación de ChatGPT o Claude.');
    // Un ejemplo de cada tipo: conversations-000 y conversations-001 tienen la misma forma.
    const vistos = new Set();
    for (const x of json) {
      const b = nombre(x.nombre), grupo = b.replace(/[-_]?\d+(?=\.json)/, '');
      if (vistos.has(grupo)) continue;
      vistos.add(grupo); examinar(b, await leer(f, x));
    }
  }
  return lineas.join('\n');
}

$('archivo').addEventListener('change', async (e) => {
  const f = e.target.files[0]; if (!f) return;
  $('salida').hidden = true; $('copiar').textContent = 'Copiar resultado'; $('estado').textContent = 'Leyendo el archivo…';
  try { $('texto').textContent = await comprobar(f); $('salida').hidden = false; $('estado').textContent = 'Listo.'; }
  catch (err) { $('estado').textContent = err.name === 'Error' ? err.message : 'No he podido leer el archivo. Prueba en un ordenador o vuelve a descargarlo.'; }
});
$('copiar').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('texto').textContent); $('copiar').textContent = 'Copiado'; }
  catch { getSelection().selectAllChildren($('texto')); $('copiar').textContent = 'Seleccionado: cópialo a mano'; }
});
}
