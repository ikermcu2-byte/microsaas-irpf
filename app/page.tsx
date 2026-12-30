import type { Metadata } from 'next';
import Calculadora from '@/components/Calculadora';
export const metadata: Metadata = { title: 'Calculadora de sueldo neto e IRPF 2026', description: 'Calcula tu neto a partir del bruto, o el bruto que necesitas pedir.' };
export default function Page() {
  return (<><h1 className="pb-6 text-3xl font-semibold">¿Cuánto cobrarás de verdad?</h1><Calculadora /></>);
}
