import datos from '../../data/irpf-2026.json' with { type: 'json' };

export type Perfil = { bruto: number; ccaa: string; hijos: number; menores3: number };
type Escala = (number | null)[][];
export const CCAA = Object.entries(datos.ccaa).map(([id, c]) => ({ id, nombre: c.nombre }));

export function porTramos(base: number, escala: Escala): number {
  let desde = 0, total = 0;
  for (const [hasta, tipo] of escala) {
    const tope = hasta ?? Infinity;
    total += Math.max(0, Math.min(base, tope) - desde) * (tipo as number) / 100;
    desde = tope;
  }
  return total;
}

function seguridadSocial(bruto: number) {
  const { tipo, baseMaxMensual: max, solidaridad } = datos.ss;
  const mes = bruto / 12;
  const extra = porTramos(mes, [[max, 0], ...solidaridad]);
  return (Math.min(mes, max) * tipo / 100 + extra) * 12;
}

function reduccionTrabajo(neto: number) {
  if (neto <= 14852) return 7302;
  if (neto <= 17673.52) return 7302 - 1.75 * (neto - 14852);
  if (neto < 19747.5) return 2364.34 - 1.14 * (neto - 17673.52);
  return 0;
}

export function calcular({ bruto, ccaa, hijos, menores3 }: Perfil) {
  const region = datos.ccaa[ccaa as keyof typeof datos.ccaa] ?? datos.ccaa.madrid;
  const ss = seguridadSocial(bruto);
  const previo = bruto - ss;
  const base = Math.max(0, previo - datos.gastos - reduccionTrabajo(previo));
  const { personal, hijos: porHijo, menorDe3 } = datos.minimo;
  let familia = Math.min(menores3, hijos) * menorDe3;
  for (let i = 0; i < hijos; i++) familia += porHijo[Math.min(i, 3)];
  const cuota = (escala: Escala, minimo: number) =>
    Math.max(0, porTramos(base, escala) - porTramos(minimo + familia, escala));
  const integra = cuota(datos.estatal, personal) + cuota(region.escala, region.minimo);
  const d = datos.deduccion;
  const deduccion = Math.max(0, d.maximo - Math.max(0, bruto - d.desde) * d.ritmo);
  const irpf = Math.max(0, integra - deduccion);
  return { bruto, ss, irpf, neto: bruto - ss - irpf, tipoEfectivo: bruto ? irpf / bruto : 0 };
}

/** Lo que te queda de los siguientes 100 € brutos. */
export const deCada100 = (p: Perfil) => calcular({ ...p, bruto: p.bruto + 100 }).neto - calcular(p).neto;

/** Bruto necesario para un neto anual (búsqueda binaria). */
export function brutoParaNeto(neto: number, p: Perfil) {
  let min = 0, max = 2_000_000;
  for (let i = 0; i < 40; i++) {
    const medio = (min + max) / 2;
    if (calcular({ ...p, bruto: medio }).neto < neto) min = medio; else max = medio;
  }
  return Math.ceil(max);
}
