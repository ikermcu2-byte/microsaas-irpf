'use client';
import { useEffect, useRef, useState } from 'react';
import { TEMAS, responder } from '@/lib/renti';

type Mensaje = { de: 'renti' | 'tu'; texto: string };

export default function Renti() {
  const [abierto, setAbierto] = useState(false);
  const [texto, setTexto] = useState('');
  const [mensajes, setMensajes] = useState<Mensaje[]>([
    { de: 'renti', texto: 'Hola, soy Renti. ¿Qué duda tienes sobre la web?' },
  ]);
  const fin = useRef<HTMLDivElement>(null);

  useEffect(() => fin.current?.scrollIntoView({ block: 'nearest' }), [mensajes, abierto]);

  const enviar = (pregunta: string) => {
    if (!pregunta.trim()) return;
    setMensajes((m) => [...m, { de: 'tu', texto: pregunta }, { de: 'renti', texto: responder(pregunta) }]);
    setTexto('');
  };

  return (
    <div
      className="fixed right-4 z-50 flex flex-col items-end gap-3"
      style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
      onKeyDown={(e) => e.key === 'Escape' && setAbierto(false)}
    >
      {abierto && (
        <section aria-label="Chat con Renti"
          className="flex h-[28rem] max-h-[70vh] w-[min(22rem,calc(100vw-2rem))] flex-col rounded-2xl border border-neutral-200 bg-white text-neutral-900 shadow-xl dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100">
          <div aria-live="polite" className="flex-1 space-y-2 overflow-y-auto p-4 text-sm">
            {mensajes.map((m, i) => (
              <p key={i} className={m.de === 'tu'
                ? 'ml-8 rounded-xl bg-emerald-700 px-3 py-2 text-white'
                : 'mr-8 rounded-xl bg-neutral-100 px-3 py-2 dark:bg-neutral-800'}>
                {m.texto}
              </p>
            ))}
            <div ref={fin} />
          </div>
          <div className="flex gap-2 overflow-x-auto px-4 pb-2">
            {TEMAS.map((t) => (
              <button key={t.pregunta} type="button" onClick={() => enviar(t.pregunta)}
                className="shrink-0 rounded-full border border-neutral-300 px-3 py-1 text-xs dark:border-neutral-600">
                {t.pregunta}
              </button>
            ))}
          </div>
          <form className="flex gap-2 p-3" onSubmit={(e) => { e.preventDefault(); enviar(texto); }}>
            <input value={texto} onChange={(e) => setTexto(e.target.value)} aria-label="Tu pregunta"
              placeholder="Escribe tu duda" maxLength={200}
              className="min-w-0 flex-1 rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-base dark:border-neutral-600" />
            <button type="submit" className="rounded-lg bg-emerald-700 px-3 text-sm text-white">Enviar</button>
          </form>
        </section>
      )}
      <button type="button" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}
        className="rounded-full bg-emerald-700 px-5 py-3 font-medium text-white shadow-lg">
        {abierto ? 'Cerrar' : 'Preguntar a Renti'}
      </button>
    </div>
  );
}
