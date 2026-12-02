import { pitchName, type SpelledNote } from '@/domain/music/core';
import { buildChord, CHORD_QUALITIES, type BuiltChord } from './chords';
import { overAltered } from './spelling';

export const INVERSION_LABELS = ['Fundamental', '1.ª inversión', '2.ª inversión', '3.ª inversión', '4.ª inversión'];

const ROLE_NAMES: Record<string, string> = {
    '1': 'Raíz', '2': 'Segunda', '3': 'Tercera', '4': 'Cuarta',
    '5': 'Quinta', '6': 'Sexta', '7': 'Séptima', '9': 'Novena',
};

/** Función de una nota dentro del acorde, a partir de su grado: "b3" -> "Tercera". */
export const roleName = (degree: string): string => ROLE_NAMES[degree.replace(/[#b]/g, '')] ?? degree;

/** Notas del acorde de la más grave a la más aguda cuando en el bajo suena la nota `inversion`. */
export function invertedNotes(chord: BuiltChord, inversion: number): SpelledNote[] {
    const n = chord.notes.length;
    const k = ((inversion % n) + n) % n;
    return [...chord.notes.slice(k), ...chord.notes.slice(0, k)];
}

/** Cuánto sube cada nota (en semitonos) respecto a la primera, si se toca cada una por encima de la anterior. */
export function ascendingRises(notes: SpelledNote[]): number[] {
    const rises: number[] = [];
    notes.forEach((n, i) => {
        if (i === 0) {
            rises.push(0);
            return;
        }
        const step = (n.pc - notes[i - 1]!.pc + 12) % 12 || 12;
        rises.push(rises[i - 1]! + step);
    });
    return rises;
}

/** Saltos en semitonos entre notas consecutivas: C E G -> [4, 3]. */
export const stackSteps = (notes: SpelledNote[]): number[] =>
    notes.slice(1).map((n, i) => n.semis - notes[i]!.semis);

/** Cifrado del bajo cifrado clásico (6, 6/4…), solo para tríadas y séptimas. */
export function figuredBass(chord: BuiltChord, inversion: number): string | null {
    const group = chord.quality.group;
    if (group === 'triad') return ['5/3', '6', '6/4'][inversion] ?? null;
    if (group === 'seventh') return ['7', '6/5', '4/3', '2'][inversion] ?? null;
    return null;
}

export type DoublingVerdict = 'safe' | 'careful' | 'avoid';

/** Consejo para repetir (duplicar) una nota del acorde. */
export function doublingAdvice(note: SpelledNote): { verdict: DoublingVerdict; text: string } {
    const plain = note.degree.replace(/[#b]/g, '');
    const altered = note.degree !== plain;
    if (plain === '1') {
        return { verdict: 'safe', text: 'Es la duplicación más habitual: refuerza el nombre del acorde sin cambiar su carácter.' };
    }
    if (plain === '5' && !altered) {
        return { verdict: 'safe', text: 'Segura: suma cuerpo y no cambia el carácter del acorde.' };
    }
    if (plain === '3') {
        return {
            verdict: 'careful',
            text: 'Se puede, pero la tercera decide si el acorde es mayor o menor: al repetirla pesa más y puede volverlo áspero. Úsala con cuidado, sobre todo en los graves.',
        };
    }
    if (altered) {
        return { verdict: 'avoid', text: 'Es una nota alterada y ya aporta tensión: repetirla la acentúa. Mejor no.' };
    }
    return { verdict: 'avoid', text: 'Mejor no: es una nota de color o de tensión y, repetida, el roce con las demás se hace más fuerte.' };
}

export type OmissionVerdict = 'optional' | 'depends' | 'essential';

/** Consejo para quitar una nota del acorde. */
export function omissionAdvice(note: SpelledNote): { verdict: OmissionVerdict; text: string } {
    const plain = note.degree.replace(/[#b]/g, '');
    const altered = note.degree !== plain;
    if (plain === '1') {
        return { verdict: 'depends', text: 'Se puede quitar si otro instrumento toca la raíz en el bajo; si estás solo, mejor mantenerla.' };
    }
    if (plain === '5' && !altered) {
        return { verdict: 'optional', text: 'Es la primera que se quita: casi no cambia el sonido ni el nombre del acorde.' };
    }
    if (plain === '3') {
        return { verdict: 'essential', text: 'Sin ella no se sabe si el acorde es mayor o menor.' };
    }
    return { verdict: 'essential', text: 'Es parte de lo que da nombre y color al acorde: si la quitas, suena a otro.' };
}

/** Otros acordes con exactamente las mismas notas (Am7 y C6, por ejemplo). */
export function equivalentChords(chord: BuiltChord): BuiltChord[] {
    const key = (pcs: number[]) => [...new Set(pcs)].sort((a, b) => a - b).join();
    const target = key(chord.notes.map((n) => n.pc));
    const rootName = chord.symbol.slice(0, chord.symbol.length - chord.quality.symbol.length);
    const flats = rootName.includes('b');
    const found: BuiltChord[] = [];
    for (let pc = 0; pc < 12; pc++) {
        const name = pitchName(pc, flats);
        for (const q of CHORD_QUALITIES) {
            const c = buildChord(name, q.id);
            if (!c || c.symbol === chord.symbol) continue;
            if (key(c.notes.map((n) => n.pc)) !== target) continue;
            if (overAltered(c.notes.map((n) => n.name)).length > 0) continue;
            found.push(c);
        }
    }
    return found;
}