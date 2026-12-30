import estado from '@/data/estado-revision.json';

const formato = (iso: string) =>
  new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));

export default function DatosRevisados() {
  const { datosVerificados, boeRevisado } = estado as {
    datosVerificados: string | null;
    boeRevisado: string | null;
  };
  return (
    <p className="text-sm text-neutral-600 dark:text-neutral-400">
      {datosVerificados ? `Datos fiscales revisados el ${formato(datosVerificados)}.` : 'Datos fiscales pendientes de revisión.'}
      {boeRevisado && ` Último rastreo automático del BOE: ${formato(boeRevisado)}.`}
    </p>
  );
}
