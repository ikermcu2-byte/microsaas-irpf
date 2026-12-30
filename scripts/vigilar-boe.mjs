import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const BASE = 'https://www.boe.es/datosabiertos/api/boe/sumario/';
const CLAVES = /\birpf\b|renta de las personas fisicas|salario minimo interprofesional|bases? (maximas?|minimas?) de cotizacion|cotizacion a la seguridad social|trabajadores por cuenta propia/;

const normalizar = (t) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/\s+/g, ' ').toLowerCase();
export const esRelevante = (texto) => CLAVES.test(normalizar(texto));

// Recorre el sumario sin depender de cuántos niveles tenga cada sección.
// Solo secciones 1 (disposiciones generales) y 3 (otras disposiciones).
export function extraerItems(nodo, seccion = '', salida = []) {
  if (Array.isArray(nodo)) nodo.forEach((n) => extraerItems(n, seccion, salida));
  else if (nodo && typeof nodo === 'object') {
    if (nodo.identificador && nodo.titulo) {
      if (/^[13]/.test(seccion)) salida.push(nodo);
      return salida;
    }
    for (const [clave, valor] of Object.entries(nodo)) {
      if (clave === 'seccion') [valor].flat().forEach((s) => extraerItems(s, String(s.codigo), salida));
      else extraerItems(valor, seccion, salida);
    }
  }
  return salida;
}

export const fechaMadrid = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(d);

async function pedir(url, accept, fetchFn) {
  const res = await fetchFn(url, { headers: { Accept: accept }, signal: AbortSignal.timeout(30_000) });
  if (res.status === 404 && url.startsWith(BASE)) return null; // día sin BOE
  if (!res.ok) throw new Error(`${res.status} en ${url}`);
  return res;
}

// Mira los últimos días para recuperar fallos y números extraordinarios.
export async function vigilar(estado, { hoy = new Date(), dias = 7, fetchFn = fetch } = {}) {
  const vistos = new Set(estado.vistos);
  const hallazgos = [];
  for (let i = dias - 1; i >= 0; i--) {
    const fecha = fechaMadrid(new Date(hoy.getTime() - i * 86_400_000));
    const res = await pedir(BASE + fecha.replaceAll('-', ''), 'application/json', fetchFn);
    if (!res) continue;
    const items = extraerItems((await res.json()).data);
    if (!items.length) throw new Error(`Sumario ${fecha} sin disposiciones: revisar el formato`);
    for (const item of items) {
      if (vistos.has(item.identificador)) continue;
      // Se lee el texto completo: muchos decretos no dicen "IRPF" en el título.
      const texto = item.url_xml ? await (await pedir(item.url_xml, 'application/xml', fetchFn)).text() : '';
      if (esRelevante(`${item.titulo} ${texto}`)) {
        hallazgos.push({ id: item.identificador, fecha, titulo: item.titulo, url: item.url_html });
      }
      vistos.add(item.identificador);
    }
  }
  return { estado: { ...estado, boeRevisado: fechaMadrid(hoy), vistos: [...vistos].slice(-5000) }, hallazgos };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ruta = 'data/estado-revision.json';
  const { estado, hallazgos } = await vigilar(JSON.parse(await readFile(ruta, 'utf8')));
  await writeFile(ruta, JSON.stringify(estado, null, 2) + '\n');
  if (hallazgos.length) {
    await writeFile('hallazgos.md', 'Comprueba si afectan a la calculadora:\n\n' +
      hallazgos.map((h) => `- [ ] ${h.fecha} [${h.id}](${h.url}): ${h.titulo}`).join('\n').slice(0, 60000) + '\n');
  }
  console.log(`${hallazgos.length} disposiciones para revisar`);
}
