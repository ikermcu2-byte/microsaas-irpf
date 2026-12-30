'use client';
import { useState } from 'react';
import { calcular, type Perfil } from '@/lib/tax-engine/engine';
import { Numero, Situacion, Conclusiones, eur } from './ui';

export default function Subida() {
  const [p, setP] = useState<Perfil>({ bruto: 30000, ccaa: 'madrid', hijos: 0, menores3: 0 });
  const [oferta, setOferta] = useState(35000);
  const a = calcular(p),
    b = calcular({ ...p, bruto: oferta });
  const bruto = oferta - p.bruto,
    neto = b.neto - a.neto;
  const impuestos = b.irpf - a.irpf,
    ss = b.ss - a.ss;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      <section className="space-y-5 rounded-3xl border border-[#E6E0D3] bg-white p-6 shadow-sm lg:col-span-5 lg:p-7">
        <Numero etiqueta="Bruto anual actual" valor={p.bruto} cambiar={(n) => setP({ ...p, bruto: n })} />
        <Numero etiqueta="Bruto anual de la oferta" valor={oferta} cambiar={setOferta} />
        <Situacion p={p} cambiar={(c) => setP({ ...p, ...c })} />
      </section>

      <section
        aria-live="polite"
        className="space-y-6 rounded-3xl border border-[#E6E0D3] bg-white p-6 shadow-sm lg:col-span-7 lg:p-8"
      >
        <div className="space-y-1">
          <p className="text-sm font-medium text-[#5F5B52]">Diferencia neta al mes (12 pagas)</p>
          <p className="font-serif text-5xl font-semibold tracking-tight tabular-nums text-[#134E3A] sm:text-6xl">
            {neto >= 0 ? '+' : ''}
            {eur(neto / 12)}
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#E8E3D8]">
          <table className="w-full text-right text-sm tabular-nums">
            <thead className="bg-[#FAF8F3] text-xs font-semibold uppercase tracking-wide text-[#6B665B]">
              <tr>
                <th className="px-4 py-3 text-left">Concepto anual</th>
                <th className="px-4 py-3">Actual</th>
                <th className="px-4 py-3">Oferta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4]">
              {(
                [
                  ['Neto al año', 'neto'],
                  ['IRPF', 'irpf'],
                  ['Seguridad Social', 'ss'],
                ] as const
              ).map(([t, k]) => (
                <tr key={k}>
                  <th scope="row" className="px-4 py-3 text-left font-medium text-[#2A2D2A]">
                    {t}
                  </th>
                  <td className="px-4 py-3 text-[#5F5B52]">{eur(a[k])}</td>
                  <td className="px-4 py-3 font-semibold text-[#161816]">{eur(b[k])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Conclusiones
          lista={
            bruto > 0
              ? [
                  `De los ${eur(bruto)} brutos de subida, te quedan ${eur(neto)} limpios al año.`,
                  `El IRPF se lleva ${eur(impuestos)} y la Seguridad Social ${eur(ss)}.`,
                  neto / bruto < 0.5
                    ? 'Menos de la mitad de la subida llega a tu bolsillo, en parte porque pueden reducirse ventajas para sueldos bajos. Aun así, cobras más.'
                    : 'Aunque cambies de tramo, cobras más: el tipo alto solo afecta a la parte que entra en ese tramo.',
                ]
              : bruto < 0
                ? [
                    `La oferta son ${eur(-bruto)} brutos menos al año.`,
                    `En neto pierdes ${eur(-neto)} al año.`,
                    'Valora también lo que no aparece aquí: horario, teletrabajo o beneficios.',
                  ]
                : ['Las dos cifras son iguales.', 'Tu neto no cambia.', 'Prueba a escribir una oferta distinta.']
          }
        />
      </section>
    </div>
  );
}
