import estado from '@/data/estado-revision.json';

const formato = (iso: string) =>
  new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));

export default function DatosRevisados() {
  const { datosVerificados, boeRevisado } = estado as {
    datosVerificados: string | null;
    boeRevisado: string | null;
  };
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-medium ${
          datosVerificados
            ? 'border-[#D8E5DD] bg-[#EFF6F2] text-[#134E3A]'
            : 'border-[#EBD9BE] bg-[#FDF6EB] text-[#9A5B13]'
        }`}
      >
        {datosVerificados ? `Datos revisados el ${formato(datosVerificados)}` : 'Datos fiscales pendientes de revisión'}
      </span>
      {boeRevisado && (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E0D3] bg-white px-3 py-1 text-[#5F5B52]">
          Último rastreo del BOE: {formato(boeRevisado)}
        </span>
      )}
    </div>
  );
}
