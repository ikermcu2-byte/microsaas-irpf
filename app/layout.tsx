import { CalculadoraProvider } from '@/components/CalculadoraProvider';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Inter, Fraunces } from 'next/font/google';
import DatosRevisados from '@/components/DatosRevisados';
import Renti from '@/components/Renti';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', weight: ['500', '600', '700'] });

export const metadata: Metadata = {
  title: 'renta. — Calculadora IRPF 2026',
  description: 'Tu sueldo neto, claro y al momento.',
  verification: {
    google: 'AQUÍ_TU_CÓDIGO',
  },
};
const NAV = [
  { href: '/', label: 'Calculadora' },
  { href: '/comparador', label: 'Comparador 26/27' },
  { href: '/tramos', label: 'Desglose por tramos' },
  { href: '/pagas-extra', label: 'Pagas extra' },
  { href: '/subida-salarial', label: 'Subida salarial' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="min-h-screen font-sans antialiased">
        <header className="sticky top-0 z-30 border-b border-[#E8E3D8]/90 bg-[#FBF9F4]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3.5">
            <div className="flex items-center gap-3">
              <Link href="/" className="font-serif text-2xl font-bold tracking-tight text-[#161816]">
                renta<span className="text-[#10B981]">.</span>
              </Link>
              <span className="hidden items-center gap-1.5 rounded-full border border-[#D8E5DD] bg-[#EFF6F2] px-3 py-1 text-xs font-medium text-[#134E3A] sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                Vigilando BOE 2026
              </span>
            </div>

            <nav className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-[#E6E0D3] bg-white p-1 shadow-xs">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium text-[#2A2D2A] transition hover:bg-[#F3EFE6] hover:text-[#134E3A]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

       <div className="mx-auto max-w-7xl px-5 pb-28 pt-8">
  <CalculadoraProvider>
    {children}
  </CalculadoraProvider>
          <footer className="mt-14 border-t border-[#E6E0D3] pt-6">
            <div className="flex flex-col gap-3 text-sm text-[#5F5B52]">
              <DatosRevisados />
              <p className="max-w-3xl leading-relaxed">
                Simulación orientativa para 2026, no es asesoramiento fiscal. Supone un contrato indefinido, un solo
                pagador, menos de 65 años y sin discapacidad. No incluye deducciones autonómicas, País Vasco, Navarra,
                Ceuta ni Melilla.
              </p>
            </div>
          </footer>
        </div>

        <Renti />
      </body>
    </html>
  );
}
