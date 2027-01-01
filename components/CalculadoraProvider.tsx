'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type ModoSalario = 'bruto' | 'neto';
export type ModoRetencion = 'porcentaje' | 'euros';

export interface EstadoCalculadora {
  modo: ModoSalario;
  salario: number;
  pagas: 12 | 14;
  comunidad: string;
  hijos: number;
  menoresTres: number;
  // Campos del estimador de devolución de la Renta
  retencionModo: ModoRetencion;
  retencionManual: number | null; // null = usar la retención estimada por defecto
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

  // Carga inicial en cliente: URL tiene prioridad sobre localStorage
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const hayParams =
        params.has('salario') ||
        params.has('bruto') ||
        params.has('pagas') ||
        params.has('ccaa') ||
        params.has('comunidad');

      if (hayParams) {
        const salarioParam = Number(
          params.get('salario') ?? params.get('bruto') ?? ESTADO_INICIAL.salario
        );
        const pagasParam = Number(params.get('pagas')) === 12 ? 12 : 14;
        const modoParam = params.get('modo') === 'neto' ? 'neto' : 'bruto';

        setEstado((prev) => ({
          ...prev,
          modo: modoParam,
          salario: Number.isFinite(salarioParam) ? salarioParam : prev.salario,
          pagas: pagasParam,
          comunidad:
            params.get('comunidad') ?? params.get('ccaa') ?? prev.comunidad,
          hijos: Number(params.get('hijos') ?? prev.hijos) || 0,
          menoresTres:
            Number(params.get('menores') ?? prev.menoresTres) || 0,
        }));
      } else {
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
      }
    } catch {
      // Si localStorage falla o viene corrupto, se mantienen los valores iniciales
    } finally {
      setHidratado(true);
    }
  }, []);

  // Guardado automático en localStorage cada vez que cambia el estado
  useEffect(() => {
    if (!hidratado) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
    } catch {
      // Sin espacio o modo privado estricto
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
      if (window.location.search) {
        window.history.replaceState({}, '', window.location.pathname);
      }
    } catch {
      // Ignorar errores de entorno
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
