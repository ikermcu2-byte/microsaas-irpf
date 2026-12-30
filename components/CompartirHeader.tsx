'use client';
import { useState } from 'react';

export default function CompartirHeader() {
  const [copiado, setCopiado] = useState(false);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <button
      type="button"
      onClick={copiar}
      className="inline-flex items-center gap-1.5 rounded-full bg-[#134E3A] px-3.5 py-1.5 text-xs font-medium text-white shadow-xs transition hover:bg-[#0E3B2B]"
    >
      {copiado ? '¡Copiado!' : 'Compartir'}
    </button>
  );
}
