'use client';
import { useEffect, useState } from 'react';
import { calcular, deCada100, brutoParaNeto, CCAA, type Perfil } from '@/lib/tax-engine/engine';
import { Numero, Situacion, Conclusiones, eur } from './ui';

export default function Calculadora() {
  const [p, setP] = useState<Perfil>({ bruto: 30000, ccaa: 'madrid', hijos: 0, menores3: 0 });
  const [inverso, setInverso] = useState(false);
  const [deseado, setDeseado] = useState(2000);
  const [pagas, setPagas] = useState(12);
  const [aviso, setAviso] = useState('');
  const cambiar = (c: Partial<Perfil>) => { setP((a) => ({ ...a, ...c })); setAviso(''); };

  // El enlace usa "#": esos datos no se envían al servidor.
  useEffect(() => {
    const q = new URLSearchParams(location.hash.slice(1));
    const num = (k: string, max: number) => Math.min(max, Math.max(0, Number(q.get(k)) || 0));
    if (!q.has('bruto')) return;
    const ccaa = CCAA.some((c) => c.id === q.get('ccaa')) ? q.get('ccaa')! : 'madrid';
    setP({ bruto: num('bruto', 1_000_000), ccaa, hijos: num('hijos', 10), menores3: num('menores3', 10) });
    if (q.get('pagas') === '14') setPagas(14);
  }, []);

  const bruto = inverso ? brutoParaNeto(deseado * pagas, p) : p.bruto;
  const perfil = { ...p, bruto };
  const r = calcular(perfil);

  const compartir = async () => {
    const q = new URLSearchParams(Object.entries({ ...perfil, pagas }).map(([k, v]) => [k, String(v)]));
    const url = `${location.origin}/#${q}`;
    try { await navigator.clipboard.writeText(url); setAviso('Enlace copiado. Incluye tu sueldo y tu situación.'); }
    catch { setAviso(url); }
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-2 text-sm">
        {[['Tengo un bruto', false], ['Quiero un neto', true]].map(([texto, v]) => (
          <button key={String(texto)} type="button" aria-pressed={inverso === v} onClick={() => setInverso(v as boolean)}
            className="rounded-full border border-neutral-300 px-4 py-2 aria-pressed:border-emerald-700 aria-pressed:bg-emerald-700 aria-pressed:text-white dark:border-neutral-700">
            {texto}
          </button>
        ))}
      </div>
      {inverso
        ? <Numero etiqueta="¿Cuánto quieres cobrar neto en cada paga?" valor={deseado} max={50000} cambiar={setDeseado} />
        : <Numero etiqueta="Sueldo bruto anual" valor={p.bruto} cambiar={(n) => cambiar({ bruto: n })} />}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={pagas === 14} onChange={(e) => setPagas(e.target.checked ? 14 : 12)} /> Cobro en 14 pagas
      </label>
      <Situacion p={p} cambiar={cambiar} />

      <section aria-live="polite" className="space-y-4 py-4">
        <p className="text-sm">{inverso ? 'Tienes que pedir, en bruto al año' : `Tu neto por paga, de media (${pagas} pagas)`}</p>
        <p className="text-6xl font-semibold tracking-tight tabular-nums">{eur(inverso ? bruto : r.neto / pagas)}</p>
        {bruto > 0 && <>
          <div aria-hidden className="flex h-3 overflow-hidden rounded-full">
            <span className="bg-emerald-600" style={{ width: `${(r.neto / bruto) * 100}%` }} />
            <span className="bg-amber-500" style={{ width: `${(r.irpf / bruto) * 100}%` }} />
            <span className="flex-1 bg-neutral-400" />
          </div>
          <p className="text-sm">Al año: neto {eur(r.neto)} (verde), IRPF {eur(r.irpf)} (ámbar), Seguridad Social {eur(r.ss)} (gris).</p>
        </>}
      </section>

      {bruto > 0 && <Conclusiones lista={[
        `De tu sueldo bruto, el IRPF se lleva un ${(r.tipoEfectivo * 100).toFixed(1).replace('.', ',')} %.`,
        `Si ganas 100 € brutos más, te quedan unos ${eur(deCada100(perfil))}.`,
        r.irpf === 0
          ? 'Con estos datos no pagas IRPF al hacer la declaración. Tu nómina puede retenerte algo que después recuperarías.'
          : 'Es el IRPF anual estimado. La retención de tu nómina puede ser distinta y ajustarse en la declaración.',
      ]} />}
      <button type="button" onClick={compartir} className="text-sm underline">Copiar enlace de esta simulación</button>
      <p role="status" className="break-all text-sm">{aviso}</p>
    </div>
  );
}
