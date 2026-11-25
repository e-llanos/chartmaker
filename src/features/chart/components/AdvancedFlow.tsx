'use client';

import { useEffect, useRef, useState } from 'react';
import type { ChartSection } from '@/domain/chart/types';
import { chunk } from '@/domain/chart/utils';
import { SECTION_TYPES, type Badge } from '@/domain/sections/section-types';
import AdvancedRow, { type SectionTag } from './AdvancedRow';

/** Estimación del ancho de un compás, en em. */
const CHAR_EM = 0.62; // un carácter de acorde en negrita
const CHORD_PAD_EM = 0.6; // espacio alrededor de un acorde
const SLASH_EM = 0.75; // un marcador "/" con su separación
const SIMILE_EM = 2.5;
/** Aire a repartir en cada compás además de su contenido: súbelo para filas más holgadas. */
const BREATH_EM = 2;
const MIN_EM = 4.5;
const GUTTER_EM = 2.6;
const MAX_PER_ROW = 16;

interface AdvancedFlowProps {
    sections: ChartSection[];
    badges: Badge[];
    count: number;
    time: { num: string; den: string };
    mapChord: (chord: string) => string;
    /** Con marcadores, los tiempos vacíos ocupan su "/" (y los compases pueden ser más estrechos). */
    markers: boolean;
}

/** Ancho que necesita un compás, en em. */
function measureEm(beats: string[], simile: boolean | undefined, mapChord: (c: string) => string, markers: boolean) {
    if (simile) return SIMILE_EM;
    const cells = beats.map((b) => (b.trim() ? mapChord(b.trim()) : ''));
    const chordEm = (c: string) => c.length * CHAR_EM + CHORD_PAD_EM;

    if (markers) return cells.reduce((n, c) => n + (c ? chordEm(c) : SLASH_EM), 0);
    // sin marcadores los tiempos son casillas iguales: todas miden como el acorde más ancho
    return cells.length * Math.max(SLASH_EM, ...cells.filter(Boolean).map(chordEm));
}

/**
 * Todas las secciones en un solo flujo de compases: cada una sigue donde acaba la anterior
 * y la fila se llena hasta el borde. Cuántos compases caben depende del ancho real
 * del contenedor y de lo que ocupa el compás más ancho.
 */
export default function AdvancedFlow({ sections, badges, count, time, mapChord, markers }: AdvancedFlowProps) {
    const hostRef = useRef<HTMLElement>(null);
    const probeRef = useRef<HTMLSpanElement>(null);
    const [box, setBox] = useState({ width: 0, em: 16 });

    useEffect(() => {
        const host = hostRef.current;
        const probe = probeRef.current;
        if (!host || !probe) return;

        const measure = () => {
            const width = host.clientWidth;
            const em = probe.offsetWidth || 16; // 1em en píxeles: sigue al tamaño del texto
            setBox((prev) => (prev.width === width && prev.em === em ? prev : { width, em }));
        };

        // Observa el contenedor (ancho) y la sonda (tamaño del texto)
        const observer = new ResizeObserver(measure);
        observer.observe(host);
        observer.observe(probe);
        return () => observer.disconnect();
    }, []);

    const items = sections.flatMap((s, i) =>
        s.measures.map((measure, j) => {
            const tag: SectionTag | undefined = j === 0
                ? {
                    id: `score-${s.id}`,
                    text: badges[i]?.text ?? '',
                    color: badges[i]?.color ?? SECTION_TYPES[s.type].color,
                    title: [s.label || SECTION_TYPES[s.type].label, s.note].filter(Boolean).join(' · '),
                    repeat: s.repeat,
                }
                : undefined;
            return { measure, tag };
        })
    );

    const minEm = Math.max(
        MIN_EM,
        ...items.map(({ measure }) => measureEm(measure.beats, measure.simile, mapChord, markers)),
    ) + BREATH_EM;

    const perRow = box.width === 0
        ? 4 // primera pintura, antes de medir
        : Math.min(MAX_PER_ROW, Math.max(2, Math.floor((box.width - box.em * GUTTER_EM) / (box.em * minEm))));

    return (
        <section ref={hostRef} className="score-flow">
            <span ref={probeRef} className="flow-probe" aria-hidden="true" />
            {chunk(items, perRow).map((row, ri) => (
                <AdvancedRow
                    key={ri}
                    fluid
                    measures={row.map((it) => it.measure)}
                    tags={row.map((it) => it.tag)}
                    perRow={perRow}
                    count={count}
                    mapChord={mapChord}
                    time={ri === 0 ? time : null}
                />
            ))}
        </section>
    );
}