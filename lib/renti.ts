// Respuestas de Renti. Edita este archivo cuando cambie la web.
export type Tema = { pregunta: string; claves: string[]; respuesta: string };

export const TEMAS: Tema[] = [
  { pregunta: '¿Cómo calculo mi sueldo neto?', claves: ['calcul', 'neto', 'empiezo', 'funciona', 'usar'],
    respuesta: 'Escribe tu sueldo bruto anual y elige tu comunidad. El neto aparece al momento. En “Afinar resultado” puedes añadir tu situación familiar.' },
  { pregunta: '¿Qué es el sueldo bruto?', claves: ['bruto'],
    respuesta: 'Es tu sueldo antes de restar el IRPF y la Seguridad Social. Suele venir en tu contrato como cifra anual.' },
  { pregunta: '¿12 o 14 pagas?', claves: ['paga', 'extra', '12', '14'],
    respuesta: 'Elige las que ponga en tu contrato. El bruto anual es el mismo; cambia cómo se reparte el neto a lo largo del año.' },
  { pregunta: '¿Cómo comparo una subida de sueldo?', claves: ['subida', 'compar', 'oferta', 'aumento'],
    respuesta: 'En “Subida salarial”, escribe tu sueldo actual y el de la oferta. Verás cuánto neto ganas al mes.' },
  { pregunta: '¿Guardáis mis datos?', claves: ['datos personales', 'mis datos', 'privacidad', 'guard', 'registr', 'cuenta'],
    respuesta: 'No hace falta registrarse. El cálculo y este chat funcionan en tu navegador.' },
  { pregunta: '¿Están actualizados los datos?', claves: ['actualiz', 'revisad', 'boe', 'fecha', 'vigente'],
    respuesta: 'Junto al resultado verás cuándo se revisaron los datos fiscales y cuándo se rastreó el BOE por última vez.' },
  { pregunta: '¿Es asesoramiento fiscal?', claves: ['asesor', 'fiable', 'exact', 'vinculante', 'legal'],
    respuesta: 'No. Es una simulación orientativa. Si tu caso es complejo, consulta a un profesional o a la Agencia Tributaria.' },
];

export const SIN_RESPUESTA =
  'Eso no lo sé responder. Puedo ayudarte con el uso de la web; para tu caso fiscal concreto, consulta a un asesor o a la Agencia Tributaria.';

const limpiar = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export function responder(texto: string): string {
  const t = ' ' + limpiar(texto).replace(/[^a-z0-9]+/g, ' ');
  let mejor: Tema | undefined;
  let puntos = 0;
  for (const tema of TEMAS) {
    // Coincidencia al inicio de palabra; las claves largas pesan más.
    const p = tema.claves.reduce((s, c) => s + (t.includes(' ' + c) ? c.length : 0), 0);
    if (p > puntos) [mejor, puntos] = [tema, p];
  }
  return mejor?.respuesta ?? SIN_RESPUESTA;
}
