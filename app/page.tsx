import type { Metadata } from 'next';
import Calculadora from '@/components/Calculadora';

export const metadata: Metadata = {
  title: 'Calculadora de sueldo neto e IRPF 2026 | renta.',
  description: 'Calcula tu neto a partir del bruto, o el bruto que necesitas pedir.',
};

export default function Page() {
  return (
    <div className="space-y-7">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#161816] sm:text-5xl">
          ¿Cuánto cobrarás{' '}
          <span className="relative inline-block whitespace-nowrap">
            de verdad
            <svg
              aria-hidden="true"
              viewBox="0 0 220 14"
              fill="none"
              preserveAspectRatio="none"
              className="absolute -bottom-2 left-0 h-3 w-full text-[#134E3A]"
            >
              <path
                d="M3 10C55 3 160 2 217 9"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </span>{' '}
          en 2026?
        </h1>
        <p className="mt-4 text-sm text-[#5F5B52] sm:text-base">
          Cálculo adaptado a las 15 comunidades de régimen común.
        </p>
      </div>
      <Calculadora />
    </div>
  );
}
