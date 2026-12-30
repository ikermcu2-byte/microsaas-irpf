'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { calcular, deCada100, brutoParaNeto, CCAA, type Perfil } from '@/lib/tax-engine/engine';
import { Numero, Situacion, Conclusiones, DonutGrafico, eur } from './ui';

export default function Calculadora() {
  const [p, setP] = useState<Perfil>({ bruto: 30000, ccaa: 'madrid', hijos: 0, menores3: 0 });
  const [inverso, setInverso] = useState(false);
  const [deseado, setDeseado] = useState(2000);
  const [pagas, setPagas] = useState(12);
  const [aviso, setAviso] = useState('');
  const cambiar = (c: Partial<Perfil>) => {
    setP((a) => ({ ...a, ...c }));
    setAviso('');
  };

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
    try {
      await navigator.clipboard.writeText(url);
      setAviso('Enlace copiado. Incluye tu sueldo y tu situación.');
    } catch {
      setAviso(url);
    }
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      {/* Columna izquierda: formulario */}
      <section className="rounded-3xl border border-[#E6E0D3] bg-white p-6 shadow-sm lg:col-span-5 lg:p-7">
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#E8E3D8] bg-[#FAF8F3] p-1 text-sm">
            {(
              [
                ['Tengo un bruto', false],
                ['Quiero un neto', true],
              ] as const
            ).map(([texto, v]) => (
              <button
                key={texto}
                type="button"
                aria-pressed={inverso === v}
                onClick={() => setInverso(v)}
                className="rounded-xl px-3 py-2.5 font-medium text-[#5F5B52] transition aria-pressed:bg-[#134E3A] aria-pressed:text-white aria-pressed:shadow-sm"
              >
                {texto}
              </button>
            ))}
          </div>

          {inverso ? (
            <Numero
              etiqueta="¿Cuánto quieres cobrar neto por paga?"
              valor={deseado}
              max={50000}
              sliderMax={6000}
              mostrarSlider
              subtitulo={`Equivale a ${eur(deseado * pagas)} netos al año (${pagas} pagas).`}
              cambiar={setDeseado}
            />
          ) : (
            <Numero
              etiqueta="Sueldo bruto anual"
              valor={p.bruto}
              mostrarSlider
              sliderMax={120000}
              subtitulo={`Equivale a ${eur(p.bruto / 12)} brutos al mes (12 pagas).`}
              cambiar={(n) => cambiar({ bruto: n })}
            />
          )}

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-[#2A2D2A]">Número de pagas</span>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {[12, 14].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={pagas === n}
                  onClick={() => setPagas(n)}
                  className="rounded-2xl border border-[#DFD9CB] bg-[#FAF8F3] px-4 py-2.5 font-medium text-[#2A2D2A] transition hover:border-[#134E3A]/50 aria-pressed:border-[#134E3A] aria-pressed:bg-[#EFF6F2] aria-pressed:text-[#134E3A]"
                >
                  {n} pagas{n === 14 ? ' (extras)' : ''}
                </button>
              ))}
            </div>
          </div>

          <Situacion p={p} cambiar={cambiar} />
        </div>
      </section>

      {/* Columna derecha: resultados */}
      <section
        aria-live="polite"
        className="space-y-6 rounded-3xl border border-[#E6E0D3] bg-white p-6 shadow-sm lg:col-span-7 lg:p-8"
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="text-sm font-medium text-[#5F5B52]">
              {inverso ? 'Tienes que pedir, en bruto al año' : 'Tu sueldo neto por paga, de media'}
            </p>
            {!inverso && (
              <span className="rounded-full bg-[#EFF6F2] px-2.5 py-0.5 text-xs font-medium text-[#134E3A]">
                en {pagas} pagas
              </span>
            )}
          </div>
          <p className="font-serif text-5xl font-semibold tracking-tight tabular-nums text-[#134E3A] sm:text-6xl">
            {eur(inverso ? bruto : r.neto / pagas)}
          </p>
          {bruto > 0 && (
            <p className="text-sm text-[#6B665B]">
              Al año: <strong className="font-semibold text-[#161816]">{eur(r.neto)} netos</strong> sobre {eur(bruto)}{' '}
              brutos.
            </p>
          )}
        </div>

        {bruto > 0 && (
          <>
            <div className="border-t border-[#EFECE4] pt-6">
              <DonutGrafico neto={r.neto} irpf={r.irpf} ss={r.ss} />
            </div>

            <Conclusiones
              lista={[
                `De tu sueldo bruto, el IRPF se lleva un ${(r.tipoEfectivo * 100).toFixed(1).replace('.', ',')} %.`,
                `Si ganas 100 € brutos más, te quedan unos ${eur(deCada100(perfil))}.`,
                r.irpf === 0
                  ? 'Con estos datos no pagas IRPF al hacer la declaración. Tu nómina puede retenerte algo que después recuperarías.'
                  : 'Es el IRPF anual estimado. La retención de tu nómina puede ser distinta y ajustarse en la declaración.',
              ]}
            />
          </>
        )}

        <div className="flex flex-col gap-3 border-t border-[#EFECE4] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/subida-salarial"
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#DFD9CB] bg-[#FAF8F3] px-4 py-2.5 text-sm font-medium text-[#2A2D2A] transition hover:border-[#134E3A] hover:text-[#134E3A]"
          >
            Simular una subida salarial →
          </Link>

          <button
            type="button"
            onClick={compartir}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#134E3A] px-5 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-[#0E3B2B]"
          >
            Compartir simulación
          </button>
        </div>

        {aviso && (
          <p role="status" className="break-all rounded-xl bg-[#F2F7F4] px-3.5 py-2 text-xs font-medium text-[#134E3A]">
            {aviso}
          </p>
        )}
      </section>
    </div>
  );
}
