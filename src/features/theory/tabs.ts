export type TheoryTab = 'scales' | 'chords' | 'harmony' | 'notes' | 'symbols';

export const THEORY_TABS: ReadonlyArray<{ id: TheoryTab; label: string }> = [
    { id: 'scales', label: 'Escalas' },
    { id: 'chords', label: 'Acordes' },
    { id: 'harmony', label: 'Armonía' },
    { id: 'notes', label: 'Notas' },
    { id: 'symbols', label: 'Simbología' },
];

/** Subsecciones de Escalas. El orden sigue lo que depende de qué: las escalas se arman con intervalos y los grados dependen de ambos. */
export type ScalesSection = 'explore' | 'intervals' | 'rules' | 'degrees';

export const SCALES_SECTIONS: ReadonlyArray<{ id: ScalesSection; label: string }> = [
    { id: 'explore', label: 'Explorar' },
    { id: 'intervals', label: 'Intervalos' },
    { id: 'rules', label: 'Cómo se construyen' },
    { id: 'degrees', label: 'Grados' },
];

/** Lee `?tab=` con tolerancia: cualquier valor desconocido abre las escalas. */
export function parseTheoryTab(value: unknown): TheoryTab {
    const v = Array.isArray(value) ? value[0] : value;
    return THEORY_TABS.some((t) => t.id === v) ? (v as TheoryTab) : 'scales';
}

/** Lee `?section=` con tolerancia: cualquier valor desconocido abre «Explorar». */
export function parseScalesSection(value: unknown): ScalesSection {
    const v = Array.isArray(value) ? value[0] : value;
    return SCALES_SECTIONS.some((s) => s.id === v) ? (v as ScalesSection) : 'explore';
}