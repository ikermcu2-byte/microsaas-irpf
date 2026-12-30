import type { Metadata } from 'next';
import Subida from '@/components/Subida';

export const metadata: Metadata = {
  title: 'Calculadora de subida salarial 2026 | renta.',
  description: 'Compara tu sueldo actual con una oferta nueva y descubre cuánto neto real ganas al mes.',
};

export default function SubidaSalarialPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-2">
        <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#161816] sm:text-5xl">
          Subida salarial
        </h1>
        <p className="text-sm text-[#5F5B52] sm:text-base">
          Compara tu sueldo actual con una nueva oferta y comprueba cuánto dinero limpio te llega realmente cada mes.
        </p>
      </div>
      <Subida />
    </div>
  );
}
