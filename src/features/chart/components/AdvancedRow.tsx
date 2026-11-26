import { Fragment, type CSSProperties } from 'react';
import { padBeats } from '@/domain/shared/beats';
import type { ChartMeasure } from '@/domain/chart/types';
import { barBetween, segments } from '@/domain/chart/utils';
import ChordText from '@/shared/viewer/ChordText';
import { Bar, MarkView, SimileIcon } from '@/shared/notation/ScoreSymbols';

export interface SectionTag {
    id: string;
    text: string;
    color: string;
    title: string;
    repeat: number;
}

interface MeasureViewProps {
    measure: ChartMeasure;
    /** Tiempos por compás. */
    count: number;
    mapChord: (chord: string) => string;
    /** Primer compás de una casilla de repetición dentro de la fila. */
    endingStart: boolean;
    tag?: SectionTag;
    /** Ancho relativo del compás (solo en el flujo continuo). */
    weight?: number;
    /** Con marcadores, los tiempos vacíos se dibujan; sin ellos, cada acorde se centra en su duración. */
    markers: boolean;
}

const LEFT_MARKS = ['segno', 'coda'];
const CENTER_MARKS = ['fermata'];

function MeasureView({ measure, count, mapChord, endingStart, tag, weight, markers }: MeasureViewProps) {
    const cells = padBeats(measure.beats, count);
    const marks = measure.marks ?? [];
    const left = marks.filter((m) => LEFT_MARKS.includes(m));
    const center = marks.filter((m) => CENTER_MARKS.includes(m));
    const right = marks.filter((m) => !LEFT_MARKS.includes(m) && !CENTER_MARKS.includes(m));

    return (
        <div
            className={`sm${measure.ending ? ' sm-ending' : ''}`}
            style={weight ? { flexGrow: weight } : undefined}
        >
            {measure.ending && (
                <span className={`sm-volta${endingStart ? ' start' : ''}`}>
                    {endingStart ? `${measure.ending}.` : ''}
                </span>
            )}

            {tag && (
                <span id={tag.id} className="sm-tag" style={{ '--c': tag.color } as CSSProperties} title={tag.title}>
                    {tag.text}
                    {tag.repeat > 1 && <small>×{tag.repeat}</small>}
                </span>
            )}

            {marks.length > 0 && (
                <div className="sm-marks">
                    <span className="sm-marks-l">{left.map((m) => <MarkView key={m} mark={m as never} />)}</span>
                    <span className="sm-marks-c">{center.map((m) => <MarkView key={m} mark={m as never} />)}</span>
                    <span className="sm-marks-r">{right.map((m) => <MarkView key={m} mark={m as never} />)}</span>
                </div>
            )}

            <div className="sm-beats" style={{ gridTemplateColumns: `repeat(${cells.length}, minmax(0, 1fr))` }}>
                {measure.simile && (measure.repeat ?? 1) > 1 && (
                    <span className="sm-simile-n" title={`El compás anterior se repite ${measure.repeat} veces`}>
                        {measure.repeat}
                    </span>
                )}
                {measure.simile ? (
                    <span className="sm-simile" style={{ gridColumn: '1 / -1' }}><SimileIcon /></span>
                ) : markers ? (
                    cells.map((beat, i) => {
                        const chord = beat.trim();
                        return (
                            <span key={i} className={`sm-beat${chord ? '' : ' empty'}`}>
                                {chord ? <ChordText chord={mapChord(chord)} /> : <span aria-hidden="true">/</span>}
                            </span>
                        );
                    })
                ) : (
                    // sin marcadores: cada acorde se centra sobre los tiempos que dura
                    segments(cells).map((p, i) => (
                        <span key={i} className="sm-beat" style={{ gridColumn: `span ${p.span}` }}>
                            {p.chord && <ChordText chord={mapChord(p.chord)} />}
                        </span>
                    ))
                )}
            </div>

            {measure.right === 'repeat' && measure.times && measure.times > 2 && (
                <span className="sm-times" title={`Se toca ${measure.times} veces`}>x{measure.times}</span>
            )}

            {measure.note && <div className="sm-note">{measure.note}</div>}
        </div>
    );
}

interface AdvancedRowProps {
    measures: ChartMeasure[];
    perRow: number;
    count: number;
    mapChord: (chord: string) => string;
    /** Compás en el margen izquierdo (solo en la primera fila). */
    time: { num: string; den: string } | null;
    tags?: Array<SectionTag | undefined>;
    fluid?: boolean;
    /** Ancho relativo de cada compás; sin esto, todos miden lo mismo. */
    weights?: number[];
    /** Dibuja los tiempos vacíos (por defecto sí). */
    markers?: boolean;
    /** Tiempos repartidos en celdas iguales (espaciado normal con filas de ancho fijo). */
    spread?: boolean;
    /** Espacio vacío al final de la fila, en las mismas unidades que `weights`. */
    ghostWeight?: number;
}

export default function AdvancedRow({
    measures, tags, weights, ghostWeight = 0, perRow, count, mapChord, time, fluid = false, markers = true, spread = false,
}: AdvancedRowProps) {
    const ghosts = weights ? 0 : Math.max(0, perRow - measures.length);
    const hasTimes = measures.some((m) => m.right === 'repeat' && (m.times ?? 0) > 2);
    return (
        <div
            className={`score-row${tags?.some(Boolean) ? ' has-tag' : ''}${hasTimes ? ' has-times' : ''}`}
            data-export-block="row"
            data-spread={spread || undefined}
            style={fluid ? undefined : { minWidth: `${perRow * 120 + 40}px` }}
        >
            <div className="score-gutter">
                {time && (
                    <span className="score-time" aria-label={`Compás ${time.num}/${time.den}`}>
                        <b>{time.num}</b>
                        <b>{time.den}</b>
                    </span>
                )}
            </div>
            <Bar kind={barBetween(undefined, measures[0])} />
            {measures.map((m, i) => (
                <Fragment key={i}>
                    <MeasureView
                        measure={m}
                        count={count}
                        mapChord={mapChord}
                        endingStart={Boolean(m.ending) && measures[i - 1]?.ending !== m.ending}
                        tag={tags?.[i]}
                        weight={weights?.[i]}
                        markers={markers}
                    />
                    <Bar kind={barBetween(m, measures[i + 1])} />
                </Fragment>
            ))}
            {Array.from({ length: ghosts }, (_, i) => (
                <span key={`g${i}`} className="sm-ghost" aria-hidden="true" />
            ))}
            {ghostWeight > 0 && <span className="sm-ghost" style={{ flexGrow: ghostWeight }} aria-hidden="true" />}
        </div>
    );
}