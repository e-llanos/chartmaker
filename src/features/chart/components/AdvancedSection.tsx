'use client';

import type { CSSProperties } from 'react';
import type { ChartMeasure, ChartSection } from '@/domain/chart/types';
import { chunk } from '@/domain/chart/utils';
import { SECTION_TYPES } from '@/domain/sections/section-types';
import AdvancedRow from './AdvancedRow';
import { measureEm, packRows, useFlowBox, type MarkersMode } from './flow-layout';

interface AdvancedSectionProps {
    section: ChartSection;
    /** Primera sección de la hoja: lleva el compás en el margen. */
    first: boolean;
    count: number;
    time: { num: string; den: string };
    mapChord: (chord: string) => string;
    /** Llena cada fila según lo que ocupa cada compás (si no, usa el "por fila" de la sección). */
    fit: boolean;
    mode: MarkersMode;
}

interface RowGroup {
    measures: ChartMeasure[];
    weights?: number[];
    ghost: number;
}

/** Una sección: su cabecera pegada a la primera fila, para que no queden separadas al paginar. */
export default function AdvancedSection({ section: s, first, count, time, mapChord, fit, mode }: AdvancedSectionProps) {
    const { hostRef, probeRef, avail } = useFlowBox();

    let groups: RowGroup[];
    if (fit) {
        const items = s.measures.map((measure) => ({ measure, em: measureEm(measure.beats, measure.simile, mapChord, mode) }));
        const rows = packRows(items, avail);
        groups = rows.map((row, ri) => {
            const used = row.reduce((n, it) => n + it.em, 0);
            return {
                measures: row.map((it) => it.measure),
                weights: row.map((it) => it.em),
                // la última fila no se estira
                ghost: ri === rows.length - 1 ? Math.max(0, avail - used) : 0,
            };
        });
    } else {
        groups = chunk(s.measures, s.perRow).map((measures) => ({ measures, ghost: 0 }));
    }

    const head = (
        <div className="score-head">
            <span className="score-label">{s.label || SECTION_TYPES[s.type].label}</span>
            {s.repeat > 1 && <span className="score-repeat">×{s.repeat}</span>}
            {s.note && <span className="score-note">{s.note}</span>}
        </div>
    );

    const renderRow = (g: RowGroup, ri: number) => (
        <AdvancedRow
            key={ri}
            fluid={fit}
            measures={g.measures}
            weights={g.weights}
            ghostWeight={g.ghost}
            perRow={fit ? g.measures.length : s.perRow}
            count={count}
            mapChord={mapChord}
            markers={mode !== 'off'}
            spread={!fit && mode === 'normal'}
            time={first && ri === 0 ? time : null}
        />
    );

    return (
        <section
            ref={hostRef}
            id={`score-${s.id}`}
            data-export-block
            className="score-section"
            style={{ '--c': SECTION_TYPES[s.type].color } as CSSProperties}
        >
            <span ref={probeRef} className="flow-probe" aria-hidden="true" />
            {groups.length === 0 ? (
                <>
                    {head}
                    <p className="line-comment score-empty">Sin compases.</p>
                </>
            ) : (
                <>
                    <div data-export-block="row">
                        {head}
                        {renderRow(groups[0], 0)}
                    </div>
                    {groups.slice(1).map((g, k) => renderRow(g, k + 1))}
                </>
            )}
        </section>
    );
}