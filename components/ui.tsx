'use client';
import { CCAA, type Perfil } from '@/lib/tax-engine/engine';

export const eur = (n: number) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' }).format(n);
export const campo = 'w-full rounded-xl border border-neutral-300 bg-transparent px-4 py-3 dark:border-neutral-700';

export function Numero({ etiqueta, valor, cambiar, max = 1_000_000 }:
  { etiqueta: string; valor: number; cambiar: (n: number) => void; max?: number }) {
  return (
    <label className="block space-y-1 text-sm">
      <span>{etiqueta}</span>
      <input type="number" inputMode="numeric" min={0} max={max} value={valor || ''} className={`${campo} text-2xl`}
        onChange={(e) => cambiar(Math.min(max, Math.max(0, Number(e.target.value))))} />
    </label>
  );
}

export function Situacion({ p, cambiar }: { p: Perfil; cambiar: (c: Partial<Perfil>) => void }) {
  return (
    <>
      <label className="block space-y-1 text-sm">
        <span>Comunidad autónoma</span>
        <select value={p.ccaa} onChange={(e) => cambiar({ ccaa: e.target.value })} className={`${campo} dark:bg-neutral-900`}>
          {CCAA.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
      </label>
      <details className="text-sm">
        <summary className="cursor-pointer py-2">Afinar resultado</summary>
        <div className="grid grid-cols-2 gap-3 pt-2">
          <Numero etiqueta="Hijos a cargo" valor={p.hijos} max={10} cambiar={(hijos) => cambiar({ hijos: Math.floor(hijos) })} />
          <Numero etiqueta="Menores de 3 años" valor={p.menores3} max={10} cambiar={(n) => cambiar({ menores3: Math.floor(n) })} />
        </div>
        <p className="pt-2 text-neutral-500">Se supone que compartes el mínimo por hijos al 100 %. Si lo repartes con el otro progenitor, tu IRPF será mayor.</p>
      </details>
    </>
  );
}

export function Conclusiones({ lista }: { lista: string[] }) {
  return (
    <ul className="space-y-3 border-t border-neutral-200 pt-5 dark:border-neutral-800">
      {lista.map((t) => <li key={t}>{t}</li>)}
    </ul>
  );
}
