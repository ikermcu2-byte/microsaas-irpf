import test from 'node:test';
import assert from 'node:assert/strict';
import datos from '../../data/irpf-2026.json' with { type: 'json' };
import { porTramos, calcular, brutoParaNeto, CCAA } from './engine.ts';

// Cuota publicada para una base liquidable de 30.000 € (espanaabogados.com)
const ref = { madrid: 5696, rioja: 5762, cantabria: 5874, murcia: 5882, valencia: 5912, canarias: 5922, galicia: 5976,
  asturias: 5978, 'castilla-y-leon': 5979, extremadura: 6001, andalucia: 6047, aragon: 6065, baleares: 6066,
  'castilla-la-mancha': 6111, cataluna: 6183 };

test('las 15 escalas cuadran con la referencia', () => {
  for (const [id, esperado] of Object.entries(ref)) {
    const c = datos.ccaa[id];
    const cuota = porTramos(30000, datos.estatal) - porTramos(5550, datos.estatal)
      + porTramos(30000, c.escala) - porTramos(c.minimo, c.escala);
    assert.ok(Math.abs(cuota - esperado) <= 1, `${id}: ${cuota}`);
  }
});
test('el neto nunca baja al ganar más', () => {
  for (const { id } of CCAA) {
    let antes = 0;
    for (let bruto = 1000; bruto <= 130000; bruto += 250) {
      const { neto } = calcular({ bruto, ccaa: id, hijos: 0, menores3: 0 });
      assert.ok(neto > antes, `${id} ${bruto}`);
      antes = neto;
    }
  }
});
test('SMI sin IRPF y cálculo inverso', () => {
  const p = { bruto: 17094, ccaa: 'madrid', hijos: 0, menores3: 0 };
  assert.equal(calcular(p).irpf, 0);
  assert.ok(Math.abs(calcular({ ...p, bruto: brutoParaNeto(25000, p) }).neto - 25000) < 2);
});
