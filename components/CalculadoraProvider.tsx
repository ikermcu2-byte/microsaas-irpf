'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type {
  GradoDiscapacidad,
  RangoEdad,
  SituacionFamiliar,
  TipoContrato,
} from '@/lib/tax-engine/engine';

export type ModoSalario = 'bruto' | 'neto';
export type ModoRetencion = 'porcentaje' | 'euros';

export interface EstadoCalculadora {
  modo: ModoSalario;
  salario: number;
  pagas: 12 | 14;
  comunidad: string;
  hijos: number;
  menoresTres: number;
  // Situación personal (Modelo 145)
  situacionFamiliar: SituacionFamiliar;
  edad: RangoEdad;
  discapacidad: GradoDiscapacidad;
  contrato: TipoContrato;
  // Campos del estimador de devolución de la Renta
  retencionModo: ModoRetencion;
  retencionManual: number | null;
  deducciones: {
    planPensiones: boolean;
    hipotecaPre2013: boolean;
    alquilerAutonomico: boolean;
    segundoPagador: boolean;
  };
}

export const ESTADO_INICIAL: EstadoCalculadora = {
  modo: 'bruto',
  salario: 30000,
  pagas: 14,
  comunidad: 'madrid',
  hijos: 0,
  menoresTres: 0,
  situacionFamiliar: 'individual',
  edad: 'menos65',
  discapacidad: 'ninguna',
  contrato: 'indefinido',
  retencionModo: 'porcentaje',
  retencionManual: null,
  deducciones: {
    planPensiones: false,
    hipotecaPre2013: false,
    alquilerAutonomico: false,
    segundoPagador: false,
  },
};

const STORAGE_KEY = 'renta_estado_v1';

interface ContextoCalculadora {
  estado: EstadoCalculadora;
  hidratado: boolean;
  actualizar: <K extends keyof EstadoCalculadora>(
    campo: K,
    valor: EstadoCalculadora[K]
  ) => void;
  actualizarDeduccion: (
    clave: keyof EstadoCalculadora['deducciones'],
    valor: boolean
  ) => void;
  restablecerDatos: () => void;
}

const CalculadoraContext = createContext<ContextoCalculadora | null>(null);

export function CalculadoraProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<EstadoCalculadora>(ESTADO_INICIAL);
  const [hidratado, setHidratado] = useState(false);

  useEffect(() => {
    try {
      const guardado = window.localStorage.getItem(STORAGE_KEY);
      if (guardado) {
        const parsed = JSON.parse(guardado) as Partial<EstadoCalculadora>;
        setEstado({
          ...ESTADO_INICIAL,
          ...parsed,
          deducciones: {
            ...ESTADO_INICIAL.deducciones,
            ...(parsed.deducciones ?? {}),
          },
        });
      }
    } catch {
      // Si localStorage falla o viene corrupto, se mantienen los valores iniciales
    } finally {
      setHidratado(true);
    }
  }, []);

  useEffect(() => {
    if (!hidratado) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
    } catch {
      // Ignorar errores de cuota / modo privado
    }
  }, [estado, hidratado]);

  const actualizar: ContextoCalculadora['actualizar'] = (campo, valor) => {
    setEstado((prev) => ({ ...prev, [campo]: valor }));
  };

  const actualizarDeduccion: ContextoCalculadora['actualizarDeduccion'] = (
    clave,
    valor
  ) => {
    setEstado((prev) => ({
      ...prev,
      deducciones: { ...prev.deducciones, [clave]: valor },
    }));
  };

  const restablecerDatos = () => {
    setEstado(ESTADO_INICIAL);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      if (window.location.search || window.location.hash) {
        window.history.replaceState({}, '', window.location.pathname);
      }
    } catch {
      // Ignorar
    }
  };

  return (
    <CalculadoraContext.Provider
      value={{ estado, hidratado, actualizar, actualizarDeduccion, restablecerDatos }}
    >
      {children}
    </CalculadoraContext.Provider>
  );
}

export function useCalculadora() {
  const ctx = useContext(CalculadoraContext);
  if (!ctx) {
    throw new Error('useCalculadora debe usarse dentro de CalculadoraProvider');
  }
  return ctx;
}
