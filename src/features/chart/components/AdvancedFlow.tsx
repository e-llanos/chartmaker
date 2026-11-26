'use client';

import type { ChartMeasure, ChartSection } from '@/domain/chart/types';
import { SECTION_TYPES, type Badge } from '@/domain/sections/section-types';
import AdvancedRow, { type SectionTag } from './AdvancedRow';
import { measureEm, packRows, useFlowBox, type MarkersMode } from './flow-layout';

interface AdvancedFlowProps {
    sections: ChartSection[];
    badges: Badge[];
    count: number;
    time: { num: string; den: string };
    mapChord: (chord: string) => string;
    mode: MarkersMode;
}

interface FlowMeasure {
    measure: ChartMeasure;
    tag?: SectionTag;
    em: number;
}

/** Todas las secciones en un solo flujo: cada una sigue donde acaba la anterior. */
export default function AdvancedFlow({ sections, badges, count, time, mapChord, mode }: AdvancedFlowProps) {
    const { hostRef, probeRef, avail } = useFlowBox();

    const items: FlowMeasure[] = sections.flatMap((s, i) =>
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
            return { measure, tag, em: measureEm(measure.beats, measure.simile, mapChord, mode) };
        })
    );

    const rows = packRows(items, avail);

    return (
        <section ref={hostRef} className="score-flow">
            <span ref={probeRef} className="flow-probe" aria-hidden="true" />
            {rows.map((row, ri) => {
                const used = row.reduce((n, it) => n + it.em, 0);
                const isLast = ri === rows.length - 1;
                return (
                    <AdvancedRow
                        key={ri}
                        fluid
                        measures={row.map((it) => it.measure)}
                        tags={row.map((it) => it.tag)}
                        weights={row.map((it) => it.em)}
                        // la última fila no se estira: deja el espacio sobrante vacío
                        ghostWeight={isLast ? Math.max(0, avail - used) : 0}
                        perRow={row.length}
                        count={count}
                        mapChord={mapChord}
                        markers={mode !== 'off'}
                        time={ri === 0 ? time : null}
                    />
                );
            })}
        </section>
    );
}