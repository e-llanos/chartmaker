/** Guía de grados de la escala: nombre, función y qué hace cada uno. */

export type DegreeMode = 'major' | 'natural-minor';

/** T, SD y D se mantienen como clave de estilo (fn-T, fn-SD, fn-D); lo que se ve es la palabra simple. */
export type DegreeFunction = 'T' | 'SD' | 'D';

export const DEGREE_FUNCTION_LABEL: Record<DegreeFunction, string> = {
    T: 'Reposo',
    SD: 'Movimiento',
    D: 'Tensión',
};

export const DEGREE_FUNCTION_HELP: Record<DegreeFunction, string> = {
    T: 'Suena a «llegar a casa».',
    SD: 'Aleja de la nota casa y prepara la tensión.',
    D: 'Pide volver a la nota casa.',
};

/** Nombre técnico de cada función, para quien lo necesite. */
export const DEGREE_FUNCTION_TECH: Record<DegreeFunction, string> = {
    T: 'función de tónica',
    SD: 'función de subdominante',
    D: 'función de dominante',
};

export interface DegreeText {
    /** Qué hace, en una frase. */
    summary: string;
    /** Más detalle, para quien quiera profundizar. */
    detail?: string;
}

export interface DegreeInfo {
    degree: number;
    roman: string;
    name: string;
    /** Nombre en la escala menor natural, si cambia. */
    minorName?: string;
    fn: DegreeFunction;
    /** De dónde sale el nombre. */
    origin: string;
    text: Record<DegreeMode, DegreeText>;
}

export const DEGREE_GUIDE: readonly DegreeInfo[] = [
    {
        degree: 1, roman: 'I', name: 'Tónica', fn: 'T',
        origin: 'Es la nota principal, el «tono» central de la escala: todo lo demás se mide desde ella.',
        text: {
            major: {
                summary: 'Es la nota «casa»: la que da nombre a la escala. Casi todo termina aquí.',
                detail: 'Es el centro: donde la música se siente en reposo.',
            },
            'natural-minor': {
                summary: 'Es la nota «casa»: la que da nombre a la escala. Casi todo termina aquí.',
                detail: 'Es el centro: donde la música se siente en reposo.',
            },
        },
    },
    {
        degree: 2, roman: 'II', name: 'Supertónica', fn: 'SD',
        origin: 'Está justo encima de la tónica («super» significa encima).',
        text: {
            major: {
                summary: 'Se siente inestable: quiere volver a la tónica o seguir avanzando.',
                detail: 'Sobre este grado se arma un acorde (el ii) que se usa justo antes del grado 5 para preparar la tensión: es la progresión ii–V–I.',
            },
            'natural-minor': {
                summary: 'Se siente inestable: quiere volver a la tónica o seguir avanzando.',
                detail: 'Está a un tono de la tónica. Su acorde en la menor es disminuido (ii°) y suena más tenso que en la mayor.',
            },
        },
    },
    {
        degree: 3, roman: 'III', name: 'Mediante', fn: 'T',
        origin: 'Queda a medio camino entre la tónica y la dominante (en medio, «mediante»).',
        text: {
            major: {
                summary: 'Es la nota que hace que la escala suene mayor.',
                detail: 'Está a una 3.ª mayor de la tónica.',
            },
            'natural-minor': {
                summary: 'Es la nota que hace que la escala suene menor.',
                detail: 'Está a una 3.ª menor de la tónica: un semitono más abajo que en la escala mayor.',
            },
        },
    },
    {
        degree: 4, roman: 'IV', name: 'Subdominante', fn: 'SD',
        origin: 'Está a una 5.ª justa por debajo de la tónica («sub» significa debajo): es como la dominante, pero hacia abajo.',
        text: {
            major: {
                summary: 'Aleja la música de la tónica y prepara la tensión del grado 5.',
                detail: 'Ir del acorde IV al I suena a «amén»: se llama cadencia plagal.',
            },
            'natural-minor': {
                summary: 'Aleja la música de la tónica y prepara la tensión del grado 5.',
                detail: 'Su acorde en la menor (iv) es menor y le da un color más oscuro al «amén» de ir del IV al I.',
            },
        },
    },
    {
        degree: 5, roman: 'V', name: 'Dominante', fn: 'D',
        origin: 'Está a una 5.ª justa por encima de la tónica. «Domina» la tonalidad porque es la que más empuja de vuelta a la nota casa.',
        text: {
            major: {
                summary: 'Crea la tensión que pide volver a la tónica. Es el segundo grado más importante.',
                detail: 'Su acorde empuja de vuelta al I: ir del V al I se llama cadencia perfecta.',
            },
            'natural-minor': {
                summary: 'Crea la tensión que pide volver a la tónica. Es el segundo grado más importante.',
                detail: 'En la menor natural su acorde (v) es más suave. Por eso muchas veces se sube la 7.ª un semitono, para que tire con más fuerza hacia la tónica.',
            },
        },
    },
    {
        degree: 6, roman: 'VI', name: 'Submediante', fn: 'T',
        origin: 'Queda a medio camino entre la tónica y la subdominante, hacia abajo. También se llama superdominante, porque está justo encima de la dominante.',
        text: {
            major: {
                summary: 'Suena como un «reposo suave»: parecido a la tónica, pero menos firme.',
                detail: 'Es la tónica de la escala relativa menor (la menor que usa las mismas notas). Su acorde (vi) comparte casi todas las notas con el I y sirve como sustituto suave.',
            },
            'natural-minor': {
                summary: 'Es una nota oscura y nostálgica: está a una 6.ª menor de la tónica.',
                detail: 'Es la tónica de la escala relativa mayor (la mayor que usa las mismas notas). Su acorde (VI) es mayor y da un respiro luminoso dentro de la tonalidad menor.',
            },
        },
    },
    {
        degree: 7, roman: 'VII', name: 'Sensible', minorName: 'Subtónica', fn: 'D',
        origin: 'La sensible está a un semitono de la tónica y «siente» su atracción. Cuando está a un tono, como en la menor natural, se llama subtónica: está debajo de la tónica y siente menos esa atracción.',
        text: {
            major: {
                summary: 'Está a un semitono de la tónica y la «empuja» hacia arriba.',
                detail: 'Por eso se llama sensible: «siente» la atracción de la tónica. Es la nota que más pide resolver.',
            },
            'natural-minor': {
                summary: 'Está un tono por debajo de la tónica: tira hacia ella, pero con menos fuerza.',
                detail: 'Si se sube un semitono, vuelve a ser una sensible y la escala pasa a llamarse menor armónica.',
            },
        },
    },
];