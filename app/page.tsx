import type { Metadata } from 'next';
import Calculadora from '@/components/Calculadora';

export const metadata: Metadata = {
  title: 'Calculadora de sueldo neto e IRPF 2026 | renta.',
  description: 'Calcula tu neto a partir del bruto, o el bruto que necesitas pedir.',
};

export default function Page() {
  return (
    <div className="space-y-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#161816] sm:text-5xl">
          ¿Cuánto cobrarás{' '}
          <span className="relative inline-block whitespace-nowrap">
            <span className="relative z-10">de verdad</span>
            <span
              aria-hidden
              className="absolute bottom-1 left-0 -z-0 h-3 w-full -rotate-1 rounded-sm bg-[#10B981]/25"
            />
          </span>{' '}
          en 2026?
        </h1>
        <p className="mt-4 text-base text-[#5F5B52] sm:text-lg">
          Calculadora de IRPF y sueldo neto mensual adaptada a las 15 comunidades de régimen común.
        </p>
      </div>
      <Calculadora />
    </div>
  );
}
