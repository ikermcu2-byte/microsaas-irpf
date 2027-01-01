'use client';
import { useCalculadora } from '@/components/CalculadoraProvider';
import EstimadorRenta from '@/components/EstimadorRenta';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  calcular,
  deCada100,
  brutoParaNeto,
  CCAA,
  type GradoDiscapacidad,
  type Perfil,
  type RangoEdad,
  type SituacionFamiliar,
  type TipoContrato,
} from '@/lib/tax-engine/engine';
import { Numero, Situacion, DonutGrafico, eur } from './ui';

export default function Calculadora() {
  const { estado, actualizar, restablecerDatos } = useCalculadora();
  const [deseado, setDeseado] = useState(2000);
  const [aviso, setAviso] = useState('');

  const inverso = estado.modo === 'neto';
  const pagas = estado.pagas;
  const p: Perfil = {
    bruto: estado.salario,
    ccaa: estado.comunidad,
    hijos: estado.hijos,
    menores3: estado.menoresTres,
    situacionFamiliar: estado.situacionFamiliar,
    edad: estado.edad,
    discapacidad: estado.discapacidad,
    contrato: estado.contrato,
  };

  const cambiar = (c: Partial<Perfil>) => {
    if (c.bruto !== undefined) actualizar('salario', c.bruto);
    if (c.ccaa !== undefined) actualizar('comunidad', c.ccaa);
    if (c.hijos !== undefined) actualizar('hijos', c.hijos);
    if (c.menores3 !== undefined) actualizar('menoresTres', c.menores3);
    if (c.situacionFamiliar !== undefined) actualizar('situacionFamiliar', c.situacionFamiliar);
    if (c.edad !== undefined) actualizar('edad', c.edad);
    if (c.discapacidad !== undefined) actualizar('discapacidad', c.discapacidad);
    if (c.contrato !== undefined) actualizar('contrato', c.contrato);
    setAviso('');
  };

  useEffect(() => {
    const q = new URLSearchParams(location.hash.slice(1));
    const num = (k: string, max: number) => Math.min(max, Math.max(0, Number(q.get(k)) || 0));
    if (!q.has('bruto')) return;
    const ccaa = CCAA.some((c) => c.id === q.get('ccaa')) ? q.get('ccaa')! : 'madrid';
    actualizar('salario', num('bruto', 1_000_000));
    actualizar('comunidad', ccaa);
    actualizar('hijos', num('hijos', 10));
    actualizar('menoresTres', num('menores3', 10));
    actualizar('pagas', q.get('pagas') === '14' ? 14 : 12);
    const sit = q.get('situacionFamiliar') as SituacionFamiliar | null;
    if (sit && ['individual', 'casado_sin_ingresos', 'monoparental'].includes(sit)) {
      actualizar('situacionFamiliar', sit);
    }
    const ed = q.get('edad') as RangoEdad | null;
    if (ed && ['menos65', '65a74', '75omas'].includes(ed)) {
      actualizar('edad', ed);
    }
    const disc = q.get('discapacidad') as GradoDiscapacidad | null;
    if (disc && ['ninguna', '33a64', '65omas'].includes(disc)) {
      actualizar('discapacidad', disc);
    }
    const con = q.get('contrato') as TipoContrato | null;
    if (con && ['indefinido', 'temporal_corto'].includes(con)) {
      actualizar('contrato', con);
    }
  }, []);

  const bruto = inverso ? brutoParaNeto(deseado * pagas, p) : p.bruto;
  const perfil = { ...p, bruto };
  const r = calcular(perfil);
  const nombreCcaa = CCAA.find((c) => c.id === p.ccaa)?.nombre ?? 'Madrid';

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

  const resetear = () => {
    restablecerDatos();
    setDeseado(2000);
    setAviso('');
    if (location.hash) {
      history.replaceState({}, '', location.pathname + location.search);
    }
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      {/* Barra lateral izquierda: configuración */}
      <aside className="rounded-3xl border border-[#E6E0D3] bg-white p-6 shadow-sm lg:sticky lg:top-24 lg:col-span-4">
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-[#161816]">Configuración</h2>
            <button
              type="button"
              onClick={compartir}
              className="text-xs font-medium text-[#134E3A] underline-offset-2 hover:underline"
            >
              Compartir
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-2xl border border-[#E8E3D8] bg-[#FAF8F3] p-1 text-xs">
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
                onClick={() => actualizar('modo', v ? 'neto' : 'bruto')}
                className="rounded-xl px-2.5 py-2 font-medium text-[#5F5B52] transition aria-pressed:bg-[#134E3A] aria-pressed:text-white aria-pressed:shadow-xs"
              >
                {texto}
              </button>
            ))}
          </div>

          {inverso ? (
            <Numero
              etiqueta="Neto deseado por paga"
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
            <span className="block text-sm font-medium text-[#2A2D2A]">Pagas</span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {([14, 12] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={pagas === n}
                  onClick={() => actualizar('pagas', n)}
                  className="rounded-xl border border-[#DFD9CB] bg-[#FAF8F3] px-3 py-2 font-medium text-[#2A2D2A] transition hover:border-[#134E3A]/50 aria-pressed:border-[#134E3A] aria-pressed:bg-[#EFF6F2] aria-pressed:text-[#134E3A]"
                >
                  {n} pagas{n === 14 ? ' (extras)' : ''}
                </button>
              ))}
            </div>
          </div>

          <Situacion p={p} cambiar={cambiar} />

          <button
            type="button"
            onClick={compartir}
            className="w-full rounded-2xl bg-[#134E3A] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-[#0E3B2B]"
          >
            Copiar enlace de simulación
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={resetear}
              className="text-xs text-[#6B665B] underline underline-offset-2 transition hover:text-[#161816]"
            >
              Restablecer datos
            </button>
          </div>

          {aviso && (
            <p role="status" className="break-all rounded-xl bg-[#F2F7F4] px-3 py-2 text-xs font-medium text-[#134E3A]">
              {aviso}
            </p>
          )}
        </div>
      </aside>

      {/* Área principal derecha */}
      <div className="space-y-6 lg:col-span-8">
        {/* Tarjeta principal de resultado */}
        <section
          aria-live="polite"
          className="space-y-6 rounded-3xl border border-[#E6E0D3] bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="grid items-center gap-6 md:grid-cols-12">
            <div className="space-y-2 md:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6B665B]">
                {inverso ? 'Bruto anual necesario' : 'Tu neto mensual'}
              </p>
              <div className="flex flex-wrap items-baseline gap-2">
                <p className="font-serif text-5xl font-semibold tracking-tight tabular-nums text-[#134E3A]">
                  {eur(inverso ? bruto : r.neto / pagas)}
                </p>
                {!inverso && <span className="text-sm font-medium text-[#6B665B]">/ paga</span>}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="rounded-full bg-[#EFF6F2] px-3 py-1 text-xs font-medium text-[#134E3A]">
                  Al año: {eur(r.neto)} netos
                </span>
                <span className="rounded-full bg-[#FAF8F3] px-3 py-1 text-xs font-medium text-[#5F5B52]">
                  {pagas} pagas · {nombreCcaa}
                </span>
              </div>
            </div>

            <div className="md:col-span-7 md:border-l md:border-[#EFECE4] md:pl-6">
              {bruto > 0 && <DonutGrafico neto={r.neto} irpf={r.irpf} ss={r.ss} />}
            </div>
          </div>

          {bruto > 0 && (
            <div className="rounded-2xl border border-[#D8E5DD] bg-[#F2F7F4] px-4 py-3 text-sm text-[#25352E]">
              <span className="font-semibold text-[#134E3A]">Tipo efectivo IRPF:</span>{' '}
              {(r.tipoEfectivo * 100).toFixed(1).replace('.', ',')} % ·{' '}
              <span className="font-semibold text-[#134E3A]">Marginal práctico:</span> si ganas 100 € brutos más, te
              quedan unos <strong className="font-semibold">{eur(deCada100(perfil))}</strong> netos.
            </div>
          )}
        </section>

        {/* Estimador de devolución / pago de la Renta */}
        {bruto > 0 && (
          <EstimadorRenta
            brutoAnual={bruto}
            irpfAnualEstimado={r.irpf}
            ssAnual={r.ss}
            tipoRetencionEstimada={r.tipoRetencionEstimada * 100}
          />
        )}

        {/* Dos tarjetas de vista rápida debajo */}
        <div className="grid gap-6 md:grid-cols-2">
          <Link
            href="/comparador"
            className="group flex flex-col justify-between rounded-3xl border border-[#E6E0D3] bg-white p-6 shadow-sm transition hover:border-[#134E3A]/50"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#161816]">Comparador 2026 vs 2027</h3>
                  <p className="text-xs text-[#6B665B]">Evolución del neto estimado en {nombreCcaa}</p>
                </div>
                <span className="text-[#134E3A] transition group-hover:translate-x-0.5">→</span>
              </div>

              <div className="space-y-2.5 pt-2 text-xs">
                <div>
                  <div className="mb-1 flex justify-between font-medium">
                    <span>2026 (actual)</span>
                    <span className="tabular-nums">{eur(r.neto / pagas)} / paga</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                    <div className="h-full w-4/5 rounded-full bg-[#10B981]" />
                  </div>
                </div>
                <div>
                  <div className="mb-1 flex justify-between font-medium text-[#6B665B]">
                    <span>2027</span>
                    <span>Pendiente BOE</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                    <div className="h-full w-4/5 rounded-full bg-[#CBD5E1]" />
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-4 text-xs font-medium text-[#134E3A]">Abrir comparador completo →</p>
          </Link>

          <Link
            href="/tramos"
            className="group flex flex-col justify-between rounded-3xl border border-[#E6E0D3] bg-white p-6 shadow-sm transition hover:border-[#134E3A]/50"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#161816]">Desglose por tramos</h3>
                  <p className="text-xs text-[#6B665B]">Cómo se reparten tus {eur(bruto)} brutos</p>
                </div>
                <span className="text-[#134E3A] transition group-hover:translate-x-0.5">→</span>
              </div>

              <div className="space-y-2.5 pt-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#5F5B52]">IRPF efectivo</span>
                  <span className="font-semibold tabular-nums text-[#161816]">
                    {(r.tipoEfectivo * 100).toFixed(1).replace('.', ',')} %
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                  <div
                    className="h-full rounded-full bg-[#D97706]"
                    style={{ width: `${Math.min(100, r.tipoEfectivo * 220)}%` }}
                  />
                </div>
                <p className="text-[#6B665B]">
                  Subir de tramo nunca te hace cobrar menos: el porcentaje alto solo aplica a la parte que entra en ese
                  escalón.
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs font-medium text-[#134E3A]">Ver explicación por tramos →</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
