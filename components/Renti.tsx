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

  useEffect(() => {
  fin.current?.scrollIntoView({ block: 'nearest' });
}, [mensajes, abierto]);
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
        <section
          aria-label="Chat con Renti"
          className="flex h-[28rem] max-h-[70vh] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-[#DFD9CB] bg-[#FBF9F4] text-[#161816] shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-[#E6E0D3] bg-white px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
              <span className="font-serif text-base font-semibold">Renti</span>
            </div>
            <span className="text-xs text-[#6B665B]">Ayuda rápida</span>
          </div>

          <div aria-live="polite" className="flex-1 space-y-2.5 overflow-y-auto p-4 text-sm">
            {mensajes.map((m, i) => (
              <p
                key={i}
                className={
                  m.de === 'tu'
                    ? 'ml-8 rounded-2xl rounded-br-sm bg-[#134E3A] px-3.5 py-2 text-white'
                    : 'mr-8 rounded-2xl rounded-bl-sm border border-[#E6E0D3] bg-white px-3.5 py-2 text-[#2A2D2A]'
                }
              >
                {m.texto}
              </p>
            ))}
            <div ref={fin} />
          </div>

          <div className="flex gap-2 overflow-x-auto px-4 pb-2">
            {TEMAS.map((t) => (
              <button
                key={t.pregunta}
                type="button"
                onClick={() => enviar(t.pregunta)}
                className="shrink-0 rounded-full border border-[#DFD9CB] bg-white px-3 py-1 text-xs font-medium text-[#2A2D2A] transition hover:border-[#134E3A] hover:text-[#134E3A]"
              >
                {t.pregunta}
              </button>
            ))}
          </div>

          <form
            className="flex gap-2 border-t border-[#E6E0D3] bg-white p-3"
            onSubmit={(e) => {
              e.preventDefault();
              enviar(texto);
            }}
          >
            <input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              aria-label="Tu pregunta"
              placeholder="Escribe tu duda..."
              maxLength={200}
              className="min-w-0 flex-1 rounded-xl border border-[#DFD9CB] bg-[#FAF8F3] px-3 py-2 text-sm focus:border-[#134E3A] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#134E3A] px-4 text-sm font-medium text-white transition hover:bg-[#0E3B2B]"
            >
              Enviar
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        aria-expanded={abierto}
        onClick={() => setAbierto(!abierto)}
        className="inline-flex items-center gap-2 rounded-full bg-[#134E3A] px-5 py-3 text-sm font-medium text-white shadow-lg transition hover:bg-[#0E3B2B]"
      >
        <span className="h-2 w-2 rounded-full bg-[#10B981]" />
        {abierto ? 'Cerrar' : 'Preguntar a Renti'}
      </button>
    </div>
  );
}
