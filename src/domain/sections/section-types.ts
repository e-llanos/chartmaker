/**
 * Tipos de sección compartidos por Cifrado y Chart.
 * `type` es también el nombre de la directiva ChordPro: {start_of_verse: Verso 1}
 */

export const SECTION_GROUPS = {
    instrumental: { label: 'Sin voz' },
    vocal: { label: 'Letra' },
    tension: { label: 'Tensión' },
    climax: { label: 'Clímax' },
    closing: { label: 'Cierre' },
} as const;

export type SectionGroup = keyof typeof SECTION_GROUPS;

export interface SectionTypeConfig {
    label: string;
    abbr: string;
    color: string;
    numbered?: boolean;
    group: SectionGroup;
}

export const SECTION_TYPES = {
    /* Sin voz: cian a azul */
    intro: { label: 'Intro', abbr: 'I', color: '#22d3ee', group: 'instrumental' },
    instrumental: { label: 'Instrumental', abbr: 'In', color: '#00a8ff', group: 'instrumental' },
    interlude: { label: 'Interludio', abbr: 'It', color: '#5b7cff', group: 'instrumental' },
    vamp: { label: 'Vamp', abbr: 'Va', color: '#6ea8ff', group: 'instrumental' },
    vuelta: { label: 'Vuelta', abbr: 'Vu', color: '#a5b8ff', group: 'instrumental' },

    /* Letra: violeta */
    verse: { label: 'Verso', abbr: 'V', color: '#8b5cf6', group: 'vocal', numbered: true },

    /* Tensión: ámbar a naranja */
    prechorus: { label: 'Pre coro', abbr: 'Pr', color: '#ffc21a', group: 'tension' },
    bridge: { label: 'Puente', abbr: 'P', color: '#ff9a1f', group: 'tension' },
    breakdown: { label: 'Breakdown', abbr: 'Bd', color: '#ff6b1a', group: 'tension' },

    /* Clímax: rojo a rosa */
    chorus: { label: 'Coro', abbr: 'C', color: '#ff3b4e', group: 'climax' },
    postchorus: { label: 'Post coro', abbr: 'Pc', color: '#ff6f91', group: 'climax' },
    refrain: { label: 'Estribillo', abbr: 'Rf', color: '#e63fa8', group: 'climax' },

    /* Cierre: verde */
    outro: { label: 'Final', abbr: 'F', color: '#22c55e', group: 'closing' },
    coda: { label: 'Coda', abbr: 'Co', color: '#10b981', group: 'closing' },
    tag: { label: 'Tag', abbr: 'T', color: '#84cc16', group: 'closing' },
} as const satisfies Record<string, SectionTypeConfig>;

export type SectionType = keyof typeof SECTION_TYPES;

export const SECTION_TYPE_KEYS = Object.keys(SECTION_TYPES) as SectionType[];

export interface Section {
    id: string | number;
    type: SectionType;
    label?: string;
}

export interface Badge {
    id: Section['id'];
    text: string;
    color: string;
    label?: string;
}

/** Etiqueta sugerida para una sección nueva: "Verso 2", "Coro", "Coro 2"... */
export function nextLabel(type: SectionType, existingCount: number): string {
    const t: SectionTypeConfig = SECTION_TYPES[type];
    return existingCount || t.numbered ? `${t.label} ${existingCount + 1}` : t.label;
}

/** Texto de la insignia circular de cada sección (V1, V2, C, Pr...). */
export function computeBadges(sections: Section[]): Badge[] {
    const counts: Partial<Record<SectionType, number>> = {};
    return sections.map((s) => {
        const t: SectionTypeConfig = SECTION_TYPES[s.type] ?? SECTION_TYPES.verse;
        counts[s.type] = (counts[s.type] ?? 0) + 1;
        return {
            id: s.id,
            text: t.numbered ? `${t.abbr}${counts[s.type]}` : t.abbr,
            color: t.color,
            label: s.label || t.label,
        };
    });
}