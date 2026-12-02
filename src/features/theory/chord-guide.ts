import type { ChordGroup } from '@/domain/music/theory/chords';

export const GROUP_INTRO: Record<ChordGroup, string> = {
    power: 'Solo dos notas: la raíz y la quinta. Sin tercera no es mayor ni menor, así que sirve para acompañar sin definir el color. Es muy habitual en el rock y en sonidos con distorsión, donde las terceras suenan turbias.',
    triad: 'Tres notas: raíz, tercera y quinta. Es la base de todo; el resto son variaciones de estas cuatro.',
    sus: 'Suspendidos: la tercera se cambia por la segunda o la cuarta. Sin tercera no es mayor ni menor, por eso suenan abiertos, «en el aire», y suelen resolver volviendo a la tercera.',
    sixth: 'Añaden la sexta a la tríada. No salen de apilar terceras, pero suenan dulces y estables: un reposo con un toque de color.',
    seventh: 'Añaden la séptima: cuatro notas. Es la familia más importante: según qué séptima y qué tríada, dan tensión (dominante) o suavidad (maj7).',
    ninth: 'Añaden la novena, que es la segunda nota de la escala una octava más arriba. Suman amplitud y color a una séptima o a una tríada.',
};

export const QUALITY_FEEL: Record<string, string> = {
    maj: 'Luminoso, abierto y estable.',
    min: 'Más oscuro e íntimo; serio o melancólico.',
    dim: 'Tenso e inestable; pide moverse.',
    aug: 'Inquieto y misterioso; no termina de asentarse.',
    sus2: 'Abierto y flotante; ni mayor ni menor.',
    sus4: 'Suspendido: la cuarta pide bajar a la tercera.',
    '7sus4': 'Abierto, con la tensión de la séptima.',
    '5': 'Firme y neutro: ni mayor ni menor.',
    '6': 'Dulce y cerrado; reposo con un toque de color.',
    m6: 'Menor con un brillo inesperado; nostálgico.',
    '7': 'Tensión que pide resolver; el sonido del blues.',
    maj7: 'Suave, soñador y sofisticado.',
    m7: 'Cálido y relajado.',
    mMaj7: 'Misterioso, de suspenso.',
    m7b5: 'Tenso y apagado; es el acorde del séptimo grado en tonalidad mayor.',
    dim7: 'Muy inestable y simétrico: pide resolver.',
    '7#5': 'Dominante con tensión extra; inquieto.',
    'maj7#5': 'Brillante y flotante, de color inusual.',
    '7b5': 'Dominante áspero, de tensión fuerte.',
    add9: 'Brillante y espacioso: un mayor con adorno.',
    '9': 'Dominante con más color.',
    maj9: 'Amplio y elegante.',
    m9: 'Cálido y profundo.',
};