'use client';
import { useState } from 'react';
import { calcular, type Perfil } from '@/lib/tax-engine/engine';
import { Numero, Situacion, Conclusiones, eur } from '@/components/ui';

export default function PagasExtraPage() {
  const [p, setP] = useState<Perfil>({ bruto: 30000, ccaa: 'madrid', hijos: 0, menores3: 0 });
  const [extra, setExtra] = useState(2000);

  const sinExtra = calcular(p);
  const conExtra = calcular({ ...p, bruto: p.bruto + extra });
  const netoExtra = conExtra.neto - sinExtra.neto;
  const irpfExtra = conExtra.irpf - sinExtra.irpf;
  const ssExtra = conExtra.ss - sinExtra.ss;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-2">
        <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#161816]">
          Calculadora de pagas extra y bonus
        </h1>
        <p className="text-sm text-[#5F5B52] sm:text-base">
          Calcula cuánto dinero limpio te llega realmente de un bonus, paga extra puntual u horas extra.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <section className="space-y-5 rounded-3xl border border-[#E6E0D3] bg-white p-6 shadow-sm lg:col-span-5">
          <Numero etiqueta="Tu sueldo bruto anual base" valor={p.bruto} cambiar={(n) => setP({ ...p, bruto: n })} />
          <Numero etiqueta="Importe bruto del extra / bonus" valor={extra} cambiar={setExtra} max={200_000} />
          <Situacion p={p} cambiar={(c) => setP({ ...p, ...c })} />
        </section>

        <section
          aria-live="polite"
          className="space-y-6 rounded-3xl border border-[#E6E0D3] bg-white p-6 shadow-sm lg:col-span-7 sm:p-8"
        >
          <div className="space-y-1">
            <p className="text-sm font-medium text-[#5F5B52]">Te queda limpio en el bolsillo</p>
            <p className="font-serif text-5xl font-semibold tracking-tight tabular-nums text-[#134E3A] sm:text-6xl">
              {eur(netoExtra)}
            </p>
            {extra > 0 && (
              <p className="text-sm text-[#6B665B]">
                De {eur(extra)} brutos ({((netoExtra / extra) * 100).toFixed(1).replace('.', ',')} % neto).
              </p>
            )}
          </div>

          <Conclusiones
            lista={
              extra > 0
                ? [
                    `El IRPF se lleva ${eur(irpfExtra)} de este ingreso extra.`,
                    `La Seguridad Social descuenta aproximadamente ${eur(ssExtra)}.`,
                    'El cálculo compara tu IRPF anual con y sin el extra, que es lo que cuenta al hacer la Renta.',
                  ]
                : ['Introduce un importe mayor que 0 € para calcular el extra neto.']
            }
          />
        </section>
      </div>
    </div>
  );
}
