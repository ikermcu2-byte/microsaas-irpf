'use client';
import {
  CCAA,
  type GradoDiscapacidad,
  type Perfil,
  type RangoEdad,
  type SituacionFamiliar,
  type TipoContrato,
} from '@/lib/tax-engine/engine';

export const eur = (n: number) =>
  new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
    useGrouping: 'always',
  }).format(n);

export const campo =
  'w-full rounded-2xl border border-[#DFD9CB] bg-[#FAF8F3] px-4 py-3 text-[#161816] transition focus:border-[#134E3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#134E3A]/15';

export function Numero({
  etiqueta,
  valor,
  cambiar,
  max = 1_000_000,
  subtitulo,
  mostrarSlider = false,
  sliderMax = 100_000,
}: {
  etiqueta: string;
  valor: number;
  cambiar: (n: number) => void;
  max?: number;
  subtitulo?: string;
  mostrarSlider?: boolean;
  sliderMax?: number;
}) {
  return (
    <div className="space-y-2">
      <label className="block space-y-1.5">
        <span className="block text-sm font-medium text-[#2A2D2A]">{etiqueta}</span>
        <div className="relative">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={max}
            value={valor || ''}
            className={`${campo} pr-10 text-2xl font-semibold tabular-nums tracking-tight`}
            onChange={(e) => cambiar(Math.min(max, Math.max(0, Number(e.target.value))))}
          />
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-lg font-medium text-[#7A756A]">
            €
          </span>
        </div>
      </label>
      {mostrarSlider && (
        <input
          type="range"
          min={0}
          max={sliderMax}
          step={500}
          value={Math.min(sliderMax, valor)}
          onChange={(e) => cambiar(Number(e.target.value))}
          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#E8E3D8] accent-[#134E3A]"
          aria-label={`Ajustar ${etiqueta}`}
        />
      )}
      {subtitulo && <p className="text-xs text-[#6B665B]">{subtitulo}</p>}
    </div>
  );
}

export function Situacion({ p, cambiar }: { p: Perfil; cambiar: (c: Partial<Perfil>) => void }) {
  return (
    <div className="space-y-4">
      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-[#2A2D2A]">Comunidad autónoma</span>
        <select
          value={p.ccaa}
          onChange={(e) => cambiar({ ccaa: e.target.value })}
          className={`${campo} cursor-pointer text-base font-medium`}
        >
          {CCAA.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
      </label>

      <details className="group rounded-2xl border border-[#E8E3D8] bg-[#FAF8F3] px-4 py-3 text-sm">
        <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-[#2A2D2A]">
          <span>Situación personal e hijos</span>
          <span className="text-[#7A756A] transition group-open:rotate-180">▾</span>
        </summary>
        <div className="mt-4 space-y-3.5 border-t border-[#E8E3D8] pt-4">
          <div className="grid grid-cols-2 gap-3">
            <Numero
              etiqueta="Hijos a cargo"
              valor={p.hijos}
              max={10}
              cambiar={(hijos) => cambiar({ hijos: Math.floor(hijos) })}
            />
            <Numero
              etiqueta="Menores de 3 años"
              valor={p.menores3}
              max={10}
              cambiar={(n) => cambiar({ menores3: Math.floor(n) })}
            />
          </div>

          <label className="block space-y-1 text-xs">
            <span className="font-medium text-[#2A2D2A]">Situación familiar</span>
            <select
              value={p.situacionFamiliar ?? 'individual'}
              onChange={(e) =>
                cambiar({ situacionFamiliar: e.target.value as SituacionFamiliar })
              }
              className="w-full cursor-pointer rounded-xl border border-[#DFD9CB] bg-white px-3 py-2 text-xs text-[#161816] focus:border-[#134E3A] focus:outline-none"
            >
              <option value="individual">Individual / soltero / ambos trabajan</option>
              <option value="casado_sin_ingresos">Casado (cónyuge &lt; 1.500 €/año)</option>
              <option value="monoparental">Monoparental (hijos a cargo)</option>
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-xs">
              <span className="font-medium text-[#2A2D2A]">Edad</span>
              <select
                value={p.edad ?? 'menos65'}
                onChange={(e) => cambiar({ edad: e.target.value as RangoEdad })}
                className="w-full cursor-pointer rounded-xl border border-[#DFD9CB] bg-white px-3 py-2 text-xs text-[#161816] focus:border-[#134E3A] focus:outline-none"
              >
                <option value="menos65">Menos de 65</option>
                <option value="65a74">65 a 74 años</option>
                <option value="75omas">75 años o más</option>
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-medium text-[#2A2D2A]">Discapacidad</span>
              <select
                value={p.discapacidad ?? 'ninguna'}
                onChange={(e) =>
                  cambiar({ discapacidad: e.target.value as GradoDiscapacidad })
                }
                className="w-full cursor-pointer rounded-xl border border-[#DFD9CB] bg-white px-3 py-2 text-xs text-[#161816] focus:border-[#134E3A] focus:outline-none"
              >
                <option value="ninguna">Ninguna</option>
                <option value="33a64">33 % a 64 %</option>
                <option value="65omas">65 % o más</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1 text-xs">
            <span className="font-medium text-[#2A2D2A]">Tipo de contrato</span>
            <select
              value={p.contrato ?? 'indefinido'}
              onChange={(e) => cambiar({ contrato: e.target.value as TipoContrato })}
              className="w-full cursor-pointer rounded-xl border border-[#DFD9CB] bg-white px-3 py-2 text-xs text-[#161816] focus:border-[#134E3A] focus:outline-none"
            >
              <option value="indefinido">Indefinido o ≥ 1 año</option>
              <option value="temporal_corto">Temporal &lt; 1 año (mín. 2 % IRPF)</option>
            </select>
          </label>

          <p className="text-xs leading-relaxed text-[#6B665B]">
            Se supone que aplicas el mínimo por hijos al 100 %. Si lo repartes con el otro progenitor, tu IRPF será
            mayor.
          </p>
        </div>
      </details>
    </div>
  );
}

export function Conclusiones({ lista, titulo = 'Lo que de verdad importa' }: { lista: string[]; titulo?: string }) {
  return (
    <div className="rounded-2xl border border-[#D8E5DD] bg-[#F2F7F4] p-5">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#134E3A]">
        <span className="h-2 w-2 rounded-full bg-[#10B981]" />
        {titulo}
      </h3>
      <ul className="space-y-2.5 text-sm leading-relaxed text-[#25352E]">
        {lista.map((t) => (
          <li key={t} className="flex items-start gap-2.5">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#134E3A]/60" />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DonutGrafico({ neto, irpf, ss }: { neto: number; irpf: number; ss: number }) {
  const total = neto + irpf + ss || 1;
  const r = 52;
  const c = 2 * Math.PI * r;
  const pNeto = neto / total;
  const pIrpf = irpf / total;
  const pSs = ss / total;

  const dNeto = pNeto * c;
  const dIrpf = pIrpf * c;
  const dSs = pSs * c;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90">
          <circle cx="66" cy="66" r={r} fill="none" stroke="#EFECE4" strokeWidth="18" />
          <circle
            cx="66"
            cy="66"
            r={r}
            fill="none"
            stroke="#10B981"
            strokeWidth="18"
            strokeDasharray={`${dNeto} ${c}`}
            strokeDashoffset={0}
          />
          <circle
            cx="66"
            cy="66"
            r={r}
            fill="none"
            stroke="#D97706"
            strokeWidth="18"
            strokeDasharray={`${dIrpf} ${c}`}
            strokeDashoffset={-dNeto}
          />
          <circle
            cx="66"
            cy="66"
            r={r}
            fill="none"
            stroke="#64748B"
            strokeWidth="18"
            strokeDasharray={`${dSs} ${c}`}
            strokeDashoffset={-(dNeto + dIrpf)}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] font-medium text-[#6B665B]">Neto</span>
          <span className="text-lg font-bold tabular-nums text-[#161816]">
            {(pNeto * 100).toFixed(1).replace('.', ',')}%
          </span>
        </div>
      </div>

      <div className="w-full space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E8E3D8] bg-[#FAF8F3] px-3.5 py-2">
          <span className="flex items-center gap-2 font-medium text-[#2A2D2A]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
            Neto anual
          </span>
          <span className="font-semibold tabular-nums text-[#161816]">{eur(neto)}</span>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E8E3D8] bg-[#FAF8F3] px-3.5 py-2">
          <span className="flex items-center gap-2 font-medium text-[#2A2D2A]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" />
            IRPF ({(pIrpf * 100).toFixed(1).replace('.', ',')} %)
          </span>
          <span className="font-semibold tabular-nums text-[#161816]">{eur(irpf)}</span>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E8E3D8] bg-[#FAF8F3] px-3.5 py-2">
          <span className="flex items-center gap-2 font-medium text-[#2A2D2A]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#64748B]" />
            Seguridad Social
          </span>
          <span className="font-semibold tabular-nums text-[#161816]">{eur(ss)}</span>
        </div>
      </div>
    </div>
  );
}
