/** Guía de intervalos: datos de teoría para la sección de escalas. */

export type IntervalCharacter = 'perfect' | 'imperfect' | 'dissonant';

/** Cómo suena cada carácter, con palabras simples. */
export const INTERVAL_CHARACTER_LABEL: Record<IntervalCharacter, string> = {
    perfect: 'Muy estable',
    imperfect: 'Agradable',
    dissonant: 'Tenso',
};

export const INTERVAL_CHARACTER_HELP: Record<IntervalCharacter, string> = {
    perfect: 'Suena firme, como si no necesitara ir a ningún lado.',
    imperfect: 'Suena dulce y agradable.',
    dissonant: 'Suena tenso: pide moverse hacia otra nota.',
};

export type IntervalQuality = 'justa' | 'mayor' | 'menor' | 'aumentada';

export interface IntervalInfo {
    semitones: number;
    /** Grado respecto a la escala mayor ("b3", "5"…): de él salen la nota y el nombre. */
    token: string;
    short: string;
    name: string;
    /** Número del intervalo: cuántas notas con nombre se cuentan (1 a 8). */
    number: number;
    /** Cualidad: el tamaño exacto dentro de ese número. */
    quality: IntervalQuality;
    character: IntervalCharacter;
    /** Qué es, en una frase simple. */
    simple: string;
    /** Cómo suena. */
    feel: string;
    /** Usos principales. */
    uses: string[];
    /** Usos y detalles para ir más a fondo. */
    deeper: string[];
    /** Una melodía conocida que empieza con este intervalo (o un truco para reconocerlo). */
    ear?: string;
}

export const INTERVAL_GUIDE: readonly IntervalInfo[] = [
    {
        semitones: 0, token: '1', short: '1J', name: 'Unísono', number: 1, quality: 'justa', character: 'perfect',
        simple: 'La misma nota dos veces.',
        feel: 'No hay distancia entre las notas: suena firme y estable.',
        uses: [
            'Cuando varias voces o instrumentos tocan la misma nota, la melodía suena más fuerte.',
            'Es el punto de partida: la nota desde la que se mide todo lo demás (el grado 1).',
        ],
        deeper: ['Repetir una nota da insistencia a una melodía.'],
        ear: 'Las dos primeras notas de «Estrellita, ¿dónde estás?».',
    },
    {
        semitones: 1, token: 'b2', short: '2m', name: '2.ª menor', number: 2, quality: 'menor', character: 'dissonant',
        simple: 'El paso más pequeño que existe: un semitono.',
        feel: 'Suena muy tenso, como un roce. Pide moverse.',
        uses: [
            'Es la distancia entre la 7.ª nota de la escala mayor y la tónica: da la sensación de «llegar a casa».',
            'En el jazz y el blues se usa para «deslizarse» hacia una nota.',
        ],
        deeper: [
            'Es el color oscuro del modo frigio (grado b2).',
            'En los acordes maj7, la 7.ª queda a un semitono de la tónica: de ahí su sonido «jazzístico».',
        ],
        ear: 'El tema de «Tiburón», al subir.',
    },
    {
        semitones: 2, token: '2', short: '2M', name: '2.ª mayor', number: 2, quality: 'mayor', character: 'dissonant',
        simple: 'Dos semitonos: un tono.',
        feel: 'Suena suave y casi neutro: es el paso natural de una melodía.',
        uses: [
            'Es el paso más común: ir de una nota a la siguiente de la escala.',
            'Acordes sus2 y add9: agregan una nota cercana para darle aire al acorde.',
        ],
        deeper: [
            'La 9.ª es una 2.ª una octava más arriba.',
            'En la escala mayor casi todos los pasos son de este tamaño (los otros dos son semitonos).',
        ],
        ear: 'Las dos primeras notas de «Martinillo» («Frère Jacques»).',
    },
    {
        semitones: 3, token: 'b3', short: '3m', name: '3.ª menor', number: 3, quality: 'menor', character: 'imperfect',
        simple: 'Tres semitonos. Es lo que hace que algo suene «menor».',
        feel: 'Suena triste, oscura o íntima.',
        uses: [
            'Es la nota que decide si un acorde es menor.',
            'Está en toda escala menor.',
        ],
        deeper: [
            'Aparece en los modos dórico, frigio y eólico.',
            'Apilar 3.ªs menores forma los acordes disminuidos.',
        ],
        ear: 'El comienzo de «Greensleeves».',
    },
    {
        semitones: 4, token: '3', short: '3M', name: '3.ª mayor', number: 3, quality: 'mayor', character: 'imperfect',
        simple: 'Cuatro semitonos. Es lo que hace que algo suene «mayor».',
        feel: 'Suena brillante, alegre y estable.',
        uses: [
            'Es la nota que decide si un acorde es mayor.',
            'Define la escala mayor.',
        ],
        deeper: [
            'Con la 7.ª menor forma el acorde dominante: la 3.ª es su nota guía.',
            'Suena tan agradable que es ideal para armonizar melodías a distancia de tercera.',
        ],
        ear: 'El inicio de «When the Saints Go Marching In».',
    },
    {
        semitones: 5, token: '4', short: '4J', name: '4.ª justa', number: 4, quality: 'justa', character: 'perfect',
        simple: 'Cinco semitonos.',
        feel: 'Suena abierta y estable; sobre una nota grave puede sentirse «en el aire».',
        uses: [
            'Acordes sus4: la 4.ª reemplaza a la 3.ª y deja el acorde «en suspenso», sin decidir si es mayor o menor.',
            'Cadencia plagal (IV → I): el típico final de «amén».',
        ],
        deeper: [
            'Movimiento por cuartas en el círculo de quintas.',
            'Es la inversión de la 5.ª justa: una 5.ª hacia abajo equivale a una 4.ª hacia arriba.',
        ],
        ear: 'El comienzo de la «Marcha nupcial» («Aquí viene la novia»).',
    },
    {
        semitones: 6, token: '#4', short: 'TT', name: 'Tritono', number: 4, quality: 'aumentada', character: 'dissonant',
        simple: 'Seis semitonos: justo la mitad de una octava. Se escribe como 4.ª aumentada o como 5.ª disminuida, según el contexto.',
        feel: 'Es el intervalo más inestable: suena muy tenso y quiere resolver.',
        uses: [
            'Es el corazón del acorde dominante (como G7): esa tensión pide volver a la tónica.',
            'Aparece en los acordes disminuidos y semidisminuidos (m7b5).',
        ],
        deeper: [
            'Sustitución tritonal en el jazz: dos dominantes a distancia de tritono comparten el mismo tritono interno.',
            'Es el color de la escala locria (b5) y de la lidia (#4).',
        ],
        ear: 'Las dos primeras notas del tema de «Los Simpson».',
    },
    {
        semitones: 7, token: '5', short: '5J', name: '5.ª justa', number: 5, quality: 'justa', character: 'perfect',
        simple: 'Siete semitonos.',
        feel: 'Suena estable, abierta y poderosa: la consonancia más pura después de la octava.',
        uses: [
            'Los «power chords» del rock: solo tónica y quinta, sin tercera.',
            'Es la base del acorde: una tríada se arma con una 3.ª y una 5.ª.',
        ],
        deeper: [
            'La dominante está a una 5.ª de la tónica (V → I) y el círculo de quintas ordena las tonalidades.',
            'Los instrumentos de la familia del violín se afinan por quintas.',
        ],
        ear: 'De la 2.ª a la 3.ª nota de «Estrellita, ¿dónde estás?».',
    },
    {
        semitones: 8, token: 'b6', short: '6m', name: '6.ª menor', number: 6, quality: 'menor', character: 'imperfect',
        simple: 'Ocho semitonos.',
        feel: 'Suena nostálgica y melancólica; más oscura que la 6.ª mayor.',
        uses: ['Es el grado 6 de la escala menor natural.'],
        deeper: [
            'También está en los modos frigio y eólico.',
            'En la escala menor armónica, la b6 junto a la 7.ª crea una 2.ª aumentada.',
            'Como b13 sobre acordes dominantes (V7b13).',
        ],
        ear: 'El inicio del tema de «Love Story» («Where do I begin»).',
    },
    {
        semitones: 9, token: '6', short: '6M', name: '6.ª mayor', number: 6, quality: 'mayor', character: 'imperfect',
        simple: 'Nueve semitonos.',
        feel: 'Suena dulce, cálida y abierta.',
        uses: [
            'Acordes con sexta (C6, Cm6): un color suave y clásico.',
            'Es frecuente en melodías de pop y en finales «abiertos».',
        ],
        deeper: ['Distingue el modo dórico (menor con 6.ª mayor) del eólico.'],
        ear: 'El inicio de «My Bonnie».',
    },
    {
        semitones: 10, token: 'b7', short: '7m', name: '7.ª menor', number: 7, quality: 'menor', character: 'dissonant',
        simple: 'Diez semitonos.',
        feel: 'Tensión suave, con sabor a blues, que invita a seguir.',
        uses: [
            'Convierte un acorde mayor en dominante: C → C7.',
            'Es la nota típica del blues.',
        ],
        deeper: [
            'Es la nota característica del modo mixolidio.',
            'Es la 7.ª de los acordes menores con séptima (m7) y de los semidisminuidos (m7b5).',
        ],
        ear: 'El inicio de «Somewhere», de West Side Story.',
    },
    {
        semitones: 11, token: '7', short: '7M', name: '7.ª mayor', number: 7, quality: 'mayor', character: 'dissonant',
        simple: 'Once semitonos: una nota antes de llegar a la octava.',
        feel: 'Suena muy tensa: tiende a subir hacia la tónica.',
        uses: [
            'Es la «sensible»: la nota que pide subir al grado 1.',
            'Da el sonido elegante de los acordes maj7.',
        ],
        deeper: ['Convierte la escala menor natural en armónica al subir su 7.ª.'],
        ear: 'Truco: es una octava menos un semitono, o sea, la nota justo anterior a la octava.',
    },
    {
        semitones: 12, token: '8', short: '8J', name: 'Octava', number: 8, quality: 'justa', character: 'perfect',
        simple: 'Doce semitonos: la misma nota, pero más aguda o más grave.',
        feel: 'Suena como «la misma nota»: es el intervalo más completo.',
        uses: [
            'Duplicar una melodía o un bajo en otro registro.',
            'Cierra la escala: la nota 8 vuelve a ser la tónica.',
        ],
        deeper: [
            'Los intervalos mayores que una octava se llaman compuestos: la 9.ª es una 2.ª más una octava.',
        ],
        ear: '«Over the Rainbow», de «Some-» a «-where».',
    },
];

/** Reglas para ir más a fondo: aparecen plegadas, después de explicar número y cualidad. */
export const INTERVAL_EXTRA_RULES: ReadonlyArray<{ title: string; text: string }> = [
    {
        title: 'Aumentado y disminuido',
        text: 'Si a un intervalo justo o mayor le sumas un semitono, queda «aumentado». Si a uno justo le restas un semitono, queda «disminuido». A uno mayor se le resta un semitono para hacerlo menor y otro más para hacerlo disminuido.',
    },
    {
        title: 'Inversión',
        text: 'Si subes la nota grave una octava, el intervalo se da vuelta y los números suman 9: 2.ª ↔ 7.ª, 3.ª ↔ 6.ª, 4.ª ↔ 5.ª. Lo justo sigue siendo justo, mayor ↔ menor y aumentado ↔ disminuido.',
    },
    {
        title: 'Simples y compuestos',
        text: 'Hasta una octava son simples. Más allá son compuestos: la 9.ª es una 2.ª más una octava, la 11.ª una 4.ª y la 13.ª una 6.ª. Por eso los acordes con extensiones usan esos números.',
    },
];