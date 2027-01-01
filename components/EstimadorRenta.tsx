'use client';

import { useCalculadora } from './CalculadoraProvider';

interface EstimadorRentaProps {
  brutoAnual: number;
  irpfAnualEstimado: number;
  ssAnual: number;
  tipoRetencionEstimada: number; // porcentaje, ej. 16.4
}

const fmt = (n: number) =>
  new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(Math.abs(n));

export default function EstimadorRenta({
  brutoAnual,
  irpfAnualEstimado,
  ssAnual,
  tipoRetencionEstimada,
}: EstimadorRentaProps) {
  const { estado, actualizar, actualizarDeduccion } = useCalculadora();

  const {
    retencionModo,
    retencionManual,
    deducciones,
    situacionFamiliar,
    edad,
    discapacidad,
    contrato,
    hijos,
    menoresTres,
  } = estado;

  const valorPorDefecto =
    retencionModo === 'porcentaje'
      ? Number(tipoRetencionEstimada.toFixed(1))
      : Math.round((brutoAnual * tipoRetencionEstimada) / 100);

  const valorActivo = retencionManual ?? valorPorDefecto;

  const irpfRetenido =
    retencionModo === 'porcentaje'
      ? (brutoAnual * valorActivo) / 100
      : valorActivo;

  const resultado = Math.round(irpfRetenido - irpfAnualEstimado);
  const esDevolver = resultado > 0;
  const esPagar = resultado < 0;

  const hayModificadores = Object.values(deducciones).some(Boolean);

  // Etiquetas legibles del perfil aplicado
  const etiquetasPerfil: string[] = [];
  if (hijos > 0) {
    etiquetasPerfil.push(
      `${hijos} ${hijos === 1 ? 'hijo' : 'hijos'}${
        menoresTres > 0 ? ` (${menoresTres} < 3 años)` : ''
      }`
    );
  }
  if (situacionFamiliar === 'casado_sin_ingresos') {
    etiquetasPerfil.push('Conjunta cónyuge');
  } else if (situacionFamiliar === 'monoparental' && hijos > 0) {
    etiquetasPerfil.push('Monoparental');
  }
  if (edad === '65a74') etiquetasPerfil.push('65–74 años');
  if (edad === '75omas') etiquetasPerfil.push('≥ 75 años');
  if (discapacidad === '33a64') etiquetasPerfil.push('Discapacidad 33–64 %');
  if (discapacidad === '65omas') etiquetasPerfil.push('Discapacidad ≥ 65 %');
  if (contrato === 'temporal_corto') etiquetasPerfil.push('Temporal < 1 año');

  return (
    <section className="rounded-3xl border border-[#E6E0D3] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-serif text-xl font-semibold text-[#161816]">
            Estimador de la Renta
          </h3>
          <p className="mt-1 text-sm text-[#5F5B52]">
            Compara el IRPF que te corresponde con el que te han retenido en nómina.
          </p>
        </div>
        <span className="rounded-full bg-[#FAF8F3] px-3 py-1 text-xs font-medium text-[#5F5B52]">
          Estimación orientativa
        </span>
      </div>

      {/* Entrada de retención y resultado */}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#2A2D2A]">
            IRPF retenido en tu nómina
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              step={retencionModo === 'porcentaje' ? 0.1 : 50}
              value={retencionManual === null ? valorPorDefecto : retencionManual}
              onChange={(e) => {
                const v = e.target.value;
                actualizar('retencionManual', v === '' ? null : Math.max(0, Number(v)));
              }}
              className="w-full rounded-xl border border-[#DFD9CB] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#161816] outline-none focus:border-[#134E3A]"
            />
            <div className="flex shrink-0 overflow-hidden rounded-xl border border-[#DFD9CB]">
              <button
                type="button"
                onClick={() => {
                  actualizar('retencionModo', 'porcentaje');
                  actualizar('retencionManual', null);
                }}
                className={`px-3 py-2 text-sm font-medium transition ${
                  retencionModo === 'porcentaje'
                    ? 'bg-[#134E3A] text-white'
                    : 'bg-white text-[#5F5B52] hover:bg-[#FAF8F3]'
                }`}
              >
                %
              </button>
              <button
                type="button"
                onClick={() => {
                  actualizar('retencionModo', 'euros');
                  actualizar('retencionManual', null);
                }}
                className={`px-3 py-2 text-sm font-medium transition ${
                  retencionModo === 'euros'
                    ? 'bg-[#134E3A] text-white'
                    : 'bg-white text-[#5F5B52] hover:bg-[#FAF8F3]'
                }`}
              >
                €
              </button>
            </div>
          </div>
          {retencionManual !== null && (
            <button
              type="button"
              onClick={() => actualizar('retencionManual', null)}
              className="mt-1.5 text-xs text-[#134E3A] underline hover:opacity-80"
            >
              Volver a la retención estimada ({tipoRetencionEstimada.toFixed(1).replace('.', ',')} %)
            </button>
          )}
        </div>

        <div
          className={`flex flex-col justify-center rounded-2xl border px-4 py-3 ${
            esDevolver
              ? 'border-[#B8DEC9] bg-[#EFF8F3]'
              : esPagar
              ? 'border-[#F1C9C4] bg-[#FDF2F1]'
              : 'border-[#E6E0D3] bg-[#FAF8F3]'
          }`}
        >
          <span className="text-xs font-medium uppercase tracking-wide text-[#5F5B52]">
            Resultado estimado
          </span>
          <div
            className={`mt-0.5 text-2xl font-bold tabular-nums ${
              esDevolver
                ? 'text-[#134E3A]'
                : esPagar
                ? 'text-[#B23A2E]'
                : 'text-[#2A2D2A]'
            }`}
          >
            {esDevolver && `+${fmt(resultado)} a devolver`}
            {esPagar && `-${fmt(resultado)} a pagar`}
            {!esDevolver && !esPagar && '0 € (cuadrada)'}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#5F5B52]">
            <span>
              Te corresponde: <strong className="text-[#161816]">{fmt(irpfAnualEstimado)}</strong>
            </span>
            <span>
              Retenido: <strong className="text-[#161816]">{fmt(irpfRetenido)}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Línea informativa de Seguridad Social + situación personal aplicada */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E8E3D8] bg-[#FAF8F3] px-4 py-2.5 text-xs text-[#5F5B52]">
        <span>
          <strong className="text-[#161816]">Seguridad Social anual:</strong> {fmt(ssAnual)}{' '}
          (ya descontada en nómina; no entra en el ajuste de la Renta).
        </span>
        {etiquetasPerfil.length > 0 && (
          <span className="rounded-full bg-white px-2.5 py-0.5 font-medium text-[#134E3A]">
            {etiquetasPerfil.join(' · ')}
          </span>
        )}
      </div>

      {/* Deducciones frecuentes (solo orientativas) */}
      <div className="mt-5 border-t border-[#EFECE4] pt-4">
        <p className="mb-2.5 text-xs font-medium text-[#5F5B52]">
          Marca si te aplica alguno de estos casos (no alteran el importe de arriba porque dependen de tus datos exactos):
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            ['planPensiones', 'Aportaciones a plan de pensiones'],
            ['hipotecaPre2013', 'Hipoteca anterior a 2013'],
            ['alquilerAutonomico', 'Deducción autonómica de alquiler'],
            ['segundoPagador', 'He tenido dos o más pagadores'],
          ].map(([clave, texto]) => {
            const k = clave as keyof typeof deducciones;
            return (
              <label
                key={k}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#E8E3D8] bg-[#FAF8F3] px-3 py-2 text-xs text-[#2A2D2A]"
              >
                <input
                  type="checkbox"
                  checked={deducciones[k]}
                  onChange={(e) => actualizarDeduccion(k, e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#134E3A]"
                />
                {texto}
              </label>
            );
          })}
        </div>
      </div>

      {/* Aviso obligatorio */}
      <p className="mt-4 rounded-xl bg-[#FAF8F3] px-3.5 py-2.5 text-xs leading-relaxed text-[#5F5B52]">
        <strong>Aviso:</strong> este resultado es una <strong>estimación orientativa</strong> y no sustituye al borrador de la Agencia Tributaria. El importe real puede variar por deducciones autonómicas, planes de pensiones, hipoteca anterior a 2013, segundo pagador u otras rentas.
        {hayModificadores &&
          ' Has marcado situaciones adicionales que podrían cambiar el resultado final a tu favor o en contra.'}
      </p>
    </section>
  );
}
