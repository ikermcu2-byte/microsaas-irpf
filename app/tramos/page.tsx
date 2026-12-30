import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Desglose por tramos de IRPF | renta.',
  description: 'Entiende cómo funcionan los tramos progresivos del IRPF sin mitos.',
};

const TRAMOS_ESTATALES_REFERENCIA = [
  { rango: 'Hasta 12.450 €', tipo: '19 %' },
  { rango: 'De 12.450 € a 20.200 €', tipo: '24 %' },
  { rango: 'De 20.200 € a 35.200 €', tipo: '30 %' },
  { rango: 'De 35.200 € a 60.000 €', tipo: '37 %' },
  { rango: 'De 60.000 € a 300.000 €', tipo: '45 %' },
  { rango: 'Más de 300.000 €', tipo: '47 %' },
];

export default function TramosPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-2">
        <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#161816]">Desglose por tramos</h1>
        <p className="text-sm text-[#5F5B52] sm:text-base">
          El IRPF es progresivo: cada tramo solo se aplica a los euros que caen dentro de ese escalón, nunca a todo tu
          sueldo.
        </p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#E6E0D3] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#FAF8F3] text-xs font-semibold uppercase tracking-wide text-[#6B665B]">
            <tr>
              <th className="px-6 py-3.5">Tramo de base liquidable</th>
              <th className="px-6 py-3.5 text-right">Tipo orientativo (estatal + aut. tipo)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFECE4]">
            {TRAMOS_ESTATALES_REFERENCIA.map((t) => (
              <tr key={t.rango}>
                <td className="px-6 py-3.5 font-medium text-[#2A2D2A]">{t.rango}</td>
                <td className="px-6 py-3.5 text-right font-semibold tabular-nums text-[#134E3A]">{t.tipo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs leading-relaxed text-[#6B665B]">
        Tabla de referencia general (suma estatal y autonómica tipo). La escala autonómica exacta varía según la
        comunidad que elijas en la calculadora.
      </p>

      <Link
        href="/"
        className="inline-flex rounded-2xl bg-[#134E3A] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#0E3B2B]"
      >
        Probar con mi sueldo en la calculadora →
      </Link>
    </div>
  );
}
