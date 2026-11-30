/** Guía de grados de la escala: nombre, función y qué hace cada uno. */

export type DegreeFunction = 'T' | 'SD' | 'D';

export const DEGREE_FUNCTION_LABEL: Record<DegreeFunction, string> = {
    T: 'Tónica',
    SD: 'Subdominante',
    D: 'Dominante',
};

/** Qué sensación da cada función, en palabras simples. */
export const DEGREE_FUNCTION_HELP: Record<DegreeFunction, string> = {
    T: 'Reposo: suena a «llegar a casa».',
    SD: 'Movimiento: aleja de la tónica y prepara la tensión.',
    D: 'Tensión: pide volver a la tónica.',
};

export interface DegreeInfo {
    degree: number;
    roman: string;
    name: string;
    /** Nombre en la escala menor natural, si cambia. */
    minorName?: string;
    fn: DegreeFunction;
    /** Qué hace, en una frase. */
    summary: string;
    /** Más detalle, para quien quiera profundizar. */
    detail?: string;
}

export const DEGREE_GUIDE: readonly DegreeInfo[] = [
    {
        degree: 1, roman: 'I', name: 'Tónica', fn: 'T',
        summary: 'Es la nota «casa»: la que da nombre a la tonalidad. Casi todo termina aquí.',
        detail: 'Es el centro de la tonalidad: donde la música se siente en reposo.',
    },
    {
        degree: 2, roman: 'II', name: 'Supertónica', fn: 'SD',
        summary: 'Está justo encima de la tónica y se siente inestable: quiere bajar a ella o avanzar hacia la dominante.',
        detail: 'Su acorde (ii) prepara la dominante en la progresión ii–V–I.',
    },
    {
        degree: 3, roman: 'III', name: 'Mediante', fn: 'T',
        summary: 'Define si la tonalidad suena mayor o menor.',
        detail: 'Queda a medio camino entre la tónica y la dominante: con 3.ª mayor suena mayor y con 3.ª menor suena menor.',
    },
    {
        degree: 4, roman: 'IV', name: 'Subdominante', fn: 'SD',
        summary: 'Aleja la música de la tónica y prepara la tensión de la dominante.',
        detail: 'Está una quinta por debajo de la tónica (de ahí «sub-dominante»). IV → I es la cadencia plagal, el «amén» de los himnos.',
    },
    {
        degree: 5, roman: 'V', name: 'Dominante', fn: 'D',
        summary: 'Crea la tensión que pide volver a la tónica. Es el segundo grado más importante.',
        detail: 'Su acorde empuja de vuelta a I: V → I se llama cadencia perfecta.',
    },
    {
        degree: 6, roman: 'VI', name: 'Superdominante (submediante)', fn: 'T',
        summary: 'Es la tónica de la escala relativa menor: suena como un «reposo suave».',
        detail: 'El acorde vi comparte casi todas las notas con I y funciona como un sustituto suave de la tónica.',
    },
    {
        degree: 7, roman: 'VII', name: 'Sensible', minorName: 'Subtónica', fn: 'D',
        summary: 'En la escala mayor está a un semitono de la tónica y la «empuja» hacia arriba.',
        detail: 'Por eso se llama sensible. Cuando está a un tono, como en la menor natural, se llama subtónica y tira con menos fuerza.',
    },
];