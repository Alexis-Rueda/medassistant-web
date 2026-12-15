export type SuggestionSet = {
  related: string[];
  unrelated: string[];
};

export const DEMO_SUGGESTIONS: Record<string, SuggestionSet> = {
  // chat — solo related (1 entrada), sin cambio de texto
  '/chat/page': { related: ['¿Cuáles son los síntomas de la gripe?'], unrelated: [] },
  '/chat/stream': { related: ['Explica qué es la hipertensión arterial'], unrelated: [] },
  '/chat/consult': {
    related: ['Tengo dolor de cabeza y fiebre desde ayer, ¿qué me recomiendas?'],
    unrelated: [],
  },
  '/chat/diagnose': {
    related: ['Dolor de pecho, falta de aire y sudoración fría, ¿qué puede ser?'],
    unrelated: [],
  },
  '/chat/explain': { related: ['Explica la diabetes tipo 2'], unrelated: [] },
  '/chat/symptoms': { related: ['Náuseas, mareo y fatiga desde hace 3 días'], unrelated: [] },

  // agent — 2 related + 1 unrelated
  '/agent/open': {
    related: [
      'Me duele mucho el pecho y estoy nervioso. ¿Tengo algún antecedente cardíaco? ¿Hay turnos de cardiología disponibles para mañana?',
      'Tengo fiebre alta y dolor de garganta, ¿a qué especialidad voy? ¿Hay algún especialista disponible para hoy?',
    ],
    unrelated: ['¿Cuál es la receta del arroz con leche?'],
  },
  '/agent/appointment': {
    related: [
      'Quiero una cita para cardiología para el {date}',
      'Necesito una cita con dermatología el {date}',
    ],
    unrelated: ['¿Cuánto pesa el planeta Tierra?'],
  },
  '/agent/orchestrator': {
    related: [
      'Me duele mucho el pecho y estoy nervioso',
      'Coordina mis diagnósticos y síntomas en un informe',
    ],
    unrelated: ['Recomiéndame una serie para ver esta noche'],
  },
  '/agent/routing': {
    related: [
      'Tengo fiebre alta y dolor de garganta, ¿a qué especialidad voy?',
      'Me duele mucho el pecho y estoy nervioso',
    ],
    unrelated: ['¿Cuántos días tiene el mes de febrero?'],
  },

  // analysis — 2 related + 1 unrelated
  '/analysis/condition': {
    related: ['Dame un resumen de la hipertensión arterial', 'Resume la diabetes tipo 2'],
    unrelated: ['¿Cuál es el mejor café de la ciudad?'],
  },
  '/analysis/conditions': {
    related: [
      'Lista condiciones relacionadas con el dolor torácico',
      'Condiciones asociadas a la fatiga crónica',
    ],
    unrelated: ['Traduce "good morning" al francés'],
  },
  '/analysis/symptoms': {
    related: [
      'Náuseas, mareo y fatiga desde hace 3 días',
      'Dolor de cabeza intenso y visión borrosa desde ayer',
    ],
    unrelated: ['¿Cuánto cuesta un ticket de autobús?'],
  },
  '/analysis/classify': {
    related: [
      'Tengo dolor de cabeza y fiebre desde ayer, clasifica mi consulta',
      'Necesito saber si mi consulta es sobre medicamentos',
    ],
    unrelated: ['¿Qué hora es en Tokio?'],
  },
};
