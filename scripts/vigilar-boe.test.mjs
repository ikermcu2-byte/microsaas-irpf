import test from 'node:test';
import assert from 'node:assert/strict';
import { vigilar, esRelevante } from './vigilar-boe.mjs';

const sumario = { data: { sumario: { diario: [{ seccion: [
  { codigo: '1', departamento: [{ epigrafe: [{ item: {
    identificador: 'BOE-A-TEST-1', titulo: 'Real decreto-ley de medidas urgentes',
    url_html: 'https://x/h', url_xml: 'https://x/xml' } }] }] },
  { codigo: '5B', departamento: [{ item: [{ identificador: 'BOE-B-TEST', titulo: 'IRPF anuncio' }] }] },
] }] } } };
const ok = async (url) => url.includes('sumario')
  ? new Response(JSON.stringify(sumario))
  : new Response('<p>Se modifica el Impuesto sobre la Renta de las Personas Físicas</p>');
const hoy = new Date('2026-12-30T10:00:00Z');

test('detecta por el texto, ignora anuncios y no repite', async () => {
  const a = await vigilar({ vistos: [] }, { hoy, fetchFn: ok });
  assert.deepEqual(a.hallazgos.map((h) => h.id), ['BOE-A-TEST-1']);
  assert.equal(a.estado.boeRevisado, '2026-12-30');
  const b = await vigilar(a.estado, { hoy, fetchFn: ok });
  assert.equal(b.hallazgos.length, 0);
});
test('si el BOE falla, no da la revisión por hecha', async () => {
  await assert.rejects(vigilar({ vistos: [] }, { hoy, fetchFn: async () => new Response('', { status: 500 }) }));
});
test('palabras clave', () => {
  assert.ok(esRelevante('Salario Mínimo Interprofesional'));
  assert.ok(!esRelevante('Convenio colectivo del metal'));
});
