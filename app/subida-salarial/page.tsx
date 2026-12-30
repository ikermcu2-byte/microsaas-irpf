import type { Metadata } from 'next';
import Subida from '@/components/Subida';
export const metadata: Metadata = { title: 'Comparador de subida salarial 2026', description: 'Cuánto neto ganas de verdad con una subida o una nueva oferta.' };
export default function Page() {
  return (<><h1 className="pb-6 text-3xl font-semibold">¿Cuánto ganas con la subida?</h1><Subida /></>);
}
