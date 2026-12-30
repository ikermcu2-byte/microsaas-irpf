'use client';
import { useState } from 'react';
import { calcular, type Perfil } from '@/lib/tax-engine/engine';
import { Numero, Situacion, Conclusiones, eur } from './ui';

export default function Subida() {
  const [p, setP] = useState<Perfil>({ bruto: 30000, ccaa: 'madrid', hijos: 0, menores3: 0 });
  const [oferta, setOferta] = useState(35000);
  const a = calcular(p), b = calcular({ ...p, bruto: oferta });
  const bruto = oferta - p.bruto, neto = b.neto - a.neto;
  const impuestos = b.irpf - a.irpf, ss = b.ss - a.ss;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Numero etiqueta="Bruto anual actual" valor={p.bruto} cambiar={(n) => setP({ ...p, bruto: n })} />
        <Numero etiqueta="Bruto anual de la oferta" valor={oferta} cambiar={setOferta} />
      </div>
      <Situacion p={p} cambiar={(c) => setP({ ...p, ...c })} />
      <section aria-live="polite" className="py-4">
        <p className="text-sm">Diferencia neta al mes (12 pagas)</p>
        <p className="text-6xl font-semibold tracking-tight tabular-nums">{neto >= 0 ? '+' : ''}{eur(neto / 12)}</p>
        <table className="mt-5 w-full text-right text-sm tabular-nums">
          <thead><tr><th /><th>Actual</th><th>Oferta</th></tr></thead>
          <tbody>
            {([['Neto al año', 'neto'], ['IRPF', 'irpf'], ['Seguridad Social', 'ss']] as const).map(([t, k]) => (
              <tr key={k} className="border-t border-neutral-200 dark:border-neutral-800">
                <th scope="row" className="py-2 text-left font-normal">{t}</th><td>{eur(a[k])}</td><td>{eur(b[k])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <Conclusiones lista={bruto > 0 ? [
        `De los ${eur(bruto)} brutos de subida, te quedan ${eur(neto)} limpios al año.`,
        `El IRPF se lleva ${eur(impuestos)} y la Seguridad Social ${eur(ss)}.`,
        neto / bruto < 0.5
          ? 'Menos de la mitad de la subida llega a tu bolsillo, en parte porque pueden reducirse ventajas para sueldos bajos. Aun así, cobras más.'
          : 'Aunque cambies de tramo, cobras más: el tipo alto solo afecta a la parte que entra en ese tramo.',
      ] : bruto < 0 ? [
        `La oferta son ${eur(-bruto)} brutos menos al año.`,
        `En neto pierdes ${eur(-neto)} al año.`,
        'Valora también lo que no aparece aquí: horario, teletrabajo o beneficios.',
      ] : [
        'Las dos cifras son iguales.', 'Tu neto no cambia.', 'Prueba a escribir una oferta distinta.',
      ]} />
    </div>
  );
}
