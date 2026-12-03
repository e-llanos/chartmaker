export type TheoryGroup = 'foundations' | 'scales' | 'chords' | 'harmony' | 'reference' | 'tools';

export type TheoryView =
    | 'notes-basics' | 'intervals'
    | 'scale-rules' | 'degrees'
    | 'chord-basics' | 'chord-types' | 'chord-inversions' | 'chord-voicing'
    | 'harmony'
    | 'symbols'
    | 'scale-explorer' | 'chord-builder' | 'notes-instrument';

export const THEORY_GROUPS: ReadonlyArray<{ id: TheoryGroup; label: string }> = [
    { id: 'foundations', label: 'Fundamentos' },
    { id: 'scales', label: 'Escalas' },
    { id: 'chords', label: 'Acordes' },
    { id: 'harmony', label: 'Armonía' },
    { id: 'reference', label: 'Referencia' },
    { id: 'tools', label: 'Herramientas' },
];

export interface TheoryViewDef {
    id: TheoryView;
    label: string;
    group: TheoryGroup;
}

/** El orden de la lista es el orden del panel lateral. */
export const THEORY_VIEWS: ReadonlyArray<TheoryViewDef> = [
    { id: 'notes-basics', label: 'Las notas', group: 'foundations' },
    { id: 'intervals', label: 'Intervalos', group: 'foundations' },

    { id: 'scale-rules', label: 'Cómo se construyen', group: 'scales' },
    { id: 'degrees', label: 'Grados', group: 'scales' },

    { id: 'chord-basics', label: 'Qué es un acorde', group: 'chords' },
    { id: 'chord-types', label: 'Tipos de acorde', group: 'chords' },
    { id: 'chord-inversions', label: 'Inversiones', group: 'chords' },
    { id: 'chord-voicing', label: 'Notas repetidas y posiciones', group: 'chords' },

    { id: 'harmony', label: 'Tonalidad y progresiones', group: 'harmony' },

    { id: 'symbols', label: 'Notación del chart', group: 'reference' },

    { id: 'scale-explorer', label: 'Explorador de escalas', group: 'tools' },
    { id: 'chord-builder', label: 'Constructor de acordes', group: 'tools' },
    { id: 'notes-instrument', label: 'Notas en el instrumento', group: 'tools' },
];

export const DEFAULT_VIEW: TheoryView = 'notes-basics';

export const viewDef = (id: TheoryView): TheoryViewDef =>
    THEORY_VIEWS.find((v) => v.id === id) ?? THEORY_VIEWS[0];

export const groupLabel = (id: TheoryGroup): string =>
    THEORY_GROUPS.find((g) => g.id === id)?.label ?? '';

type Param = string | string[] | undefined;
const first = (value: Param): string | undefined => (Array.isArray(value) ? value[0] : value);

/** Enlaces anteriores: `?tab=` y `?section=` equivalen a una vista nueva. */
const LEGACY: Record<string, Partial<Record<string, TheoryView>>> = {
    scales: {
        explore: 'scale-explorer', intervals: 'intervals', rules: 'scale-rules', degrees: 'degrees',
    },
    chords: {
        explore: 'chord-builder', basics: 'chord-basics', types: 'chord-types',
        inversions: 'chord-inversions', voicing: 'chord-voicing',
    },
};
const LEGACY_TAB_DEFAULT: Record<string, TheoryView> = {
    scales: 'scale-explorer',
    chords: 'chord-builder',
    harmony: 'harmony',
    notes: 'notes-instrument',
    symbols: 'symbols',
};

/** Lee `?v=` (o los parámetros antiguos) con tolerancia: lo desconocido abre la vista por defecto. */
export function parseTheoryView(params: { v?: Param; tab?: Param; section?: Param }): TheoryView {
    const v = first(params.v);
    if (THEORY_VIEWS.some((x) => x.id === v)) return v as TheoryView;

    const tab = first(params.tab);
    if (tab && LEGACY_TAB_DEFAULT[tab]) {
        const section = first(params.section);
        return (section && LEGACY[tab]?.[section]) || LEGACY_TAB_DEFAULT[tab];
    }
    return DEFAULT_VIEW;
}