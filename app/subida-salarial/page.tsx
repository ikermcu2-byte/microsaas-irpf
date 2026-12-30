import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Comparador IRPF 2026 vs 2027 | renta.',
  description: 'Comparativa de tu sueldo neto entre 2026 y 2027.',
};

export default function ComparadorPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-2">
        <span className="inline-flex rounded-full border border-[#EBD9BE] bg-[#FDF6EB] px-3 py-1 text-xs font-medium text-[#9A5B13]">
          Datos de 2027 pendientes de confirmación oficial
        </span>
        <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#161816]">Comparador 2026 vs 2027</h1>
        <p className="text-sm text-[#5F5B52] sm:text-base">
          En cuanto el BOE y las comunidades autónomas publiquen las escalas definitivas de 2027, aquí podrás comparar
          tu sueldo neto año contra año.
        </p>
      </div>

      <div className="rounded-3xl border border-[#E6E0D3] bg-white p-6 shadow-sm sm:p-8">
        <h2 className="font-serif text-xl font-semibold text-[#161816]">¿Por qué no inventamos la cifra de 2027?</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#5F5B52]">
          Preferimos no mostrar porcentajes provisionales ni anuncios políticos todavía no publicados oficialmente. El
          vigilante automático del BOE comprueba cada día los cambios para que el comparador se active con cifras
          verificadas.
        </p>
        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex rounded-2xl bg-[#134E3A] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#0E3B2B]"
          >
            Volver a la calculadora 2026 →
          </Link>
        </div>
      </div>
    </div>
  );
}
