import type { Metadata } from 'next';
import Link from 'next/link';
import DatosRevisados from '@/components/DatosRevisados';
import Renti from '@/components/Renti';
import './globals.css';

export const metadata: Metadata = { title: 'Calculadora IRPF 2026', description: 'Tu sueldo neto, claro y al momento.' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-white text-neutral-900 antialiased dark:bg-neutral-950 dark:text-neutral-100">
        <div className="mx-auto max-w-xl px-5 pb-28">
          <nav className="flex gap-6 py-5 text-sm">
            <Link href="/">Calculadora</Link>
            <Link href="/subida-salarial">Subida salarial</Link>
          </nav>
          <main>{children}</main>
          <footer className="mt-10 space-y-2 text-sm text-neutral-600 dark:text-neutral-400">
            <DatosRevisados />
            <p>Simulación orientativa para 2026, no es asesoramiento fiscal. Supone un contrato indefinido, un solo pagador, menos de 65 años y sin discapacidad. No incluye deducciones autonómicas, País Vasco, Navarra, Ceuta ni Melilla.</p>
          </footer>
        </div>
        <Renti />
      </body>
    </html>
  );
}
