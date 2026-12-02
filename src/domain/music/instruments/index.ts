import { mod, type SpelledNote } from '@/domain/music/core';

export type Instrument = 'piano' | 'guitar' | 'bass';

/** Instrumentos con mástil: los que tienen cuerdas y afinación. */
export type FrettedInstrument = Exclude<Instrument, 'piano'>;

export interface Tuning {
    id: string;
    label: string;
    /** A qué instrumento pertenece la afinación. */
    instrument: FrettedInstrument;
    /** Nota MIDI de cada cuerda, de la más grave a la más aguda. */
    strings: number[];
    /** Nombra las notas con bemoles (para afinaciones como medio tono abajo). */
    flats?: boolean;
}

export const TUNINGS: Tuning[] = [
    // Guitarra
    { id: 'standard', instrument: 'guitar', label: 'Estándar (E A D G B E)', strings: [40, 45, 50, 55, 59, 64] },
    { id: 'drop-d', instrument: 'guitar', label: 'Drop D (D A D G B E)', strings: [38, 45, 50, 55, 59, 64] },
    { id: 'dadgad', instrument: 'guitar', label: 'DADGAD (D A D G A D)', strings: [38, 45, 50, 55, 57, 62] },
    {
        id: 'half-down', instrument: 'guitar', label: 'Medio tono abajo (Eb Ab Db Gb Bb Eb)',
        strings: [39, 44, 49, 54, 58, 63], flats: true,
    },
    { id: 'open-g', instrument: 'guitar', label: 'Open G (D G D G B D)', strings: [38, 43, 50, 55, 59, 62] },

    // Bajo
    { id: 'bass-4', instrument: 'bass', label: 'Bajo de 4 cuerdas (E A D G)', strings: [28, 33, 38, 43] },
    { id: 'bass-4-drop-d', instrument: 'bass', label: 'Bajo de 4, Drop D (D A D G)', strings: [26, 33, 38, 43] },
    {
        id: 'bass-4-half-down', instrument: 'bass', label: 'Bajo de 4, medio tono abajo (Eb Ab Db Gb)',
        strings: [27, 32, 37, 42], flats: true,
    },
    { id: 'bass-5', instrument: 'bass', label: 'Bajo de 5 cuerdas (B E A D G)', strings: [23, 28, 33, 38, 43] },
    { id: 'bass-6', instrument: 'bass', label: 'Bajo de 6 cuerdas (B E A D G C)', strings: [23, 28, 33, 38, 43, 48] },
];

export const getTuning = (id: string): Tuning => TUNINGS.find((t) => t.id === id) ?? TUNINGS[0]!;

/** Afinaciones de un instrumento con mástil. */
export const tuningsFor = (instrument: FrettedInstrument): Tuning[] =>
    TUNINGS.filter((t) => t.instrument === instrument);

/** Afinación con la que arranca cada instrumento. */
export const defaultTuningId = (instrument: Instrument): string => (instrument === 'bass' ? 'bass-4' : 'standard');

/** Octava científica de una nota MIDI: 60 -> 4 (C4 = do central). */
export const midiOctave = (midi: number): number => Math.floor(midi / 12) - 1;

/** ¿Conviene nombrar las notas que no pertenecen a la escala con bemoles? */
export function preferFlatsFor(notes: SpelledNote[] | null, tuning?: Tuning): boolean {
    const hasFlat = notes?.some((n) => n.name.includes('b')) ?? false;
    const hasSharp = notes?.some((n) => n.name.includes('#')) ?? false;
    if (hasFlat !== hasSharp) return hasFlat;
    return tuning?.flats ?? false;
}

export interface FretCell {
    /** 0 = la cuerda más aguda (arriba en el dibujo). */
    row: number;
    fret: number;
    midi: number;
    pc: number;
    octave: number;
}

/** Mástil: una fila por cuerda (de la más aguda a la más grave) y una columna por traste, del 0 al `frets`. */
export function buildFretboard(tuning: Tuning, frets: number): FretCell[][] {
    return [...tuning.strings].reverse().map((open, row) =>
        Array.from({ length: frets + 1 }, (_, fret) => {
            const midi = open + fret;
            return { row, fret, midi, pc: mod(midi, 12), octave: midiOctave(midi) };
        }),
    );
}

/** Trastes con marca en el mástil (puntos). El 12 y el 24 llevan dos. */
export const FRET_MARKERS: number[] = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];
export const DOUBLE_MARKERS: number[] = [12, 24];