'use client';

import { useMemo, useState } from 'react';
import { formatChordSymbol, formatNote, type NameStyle } from '@/domain/music/core';
import { buildChord } from '@/domain/music/theory/chords';
import {
    ascendingRises, doublingAdvice, equivalentChords, omissionAdvice, roleName,
} from '@/domain/music/theory/chord-study';
import InstrumentControls from './InstrumentControls';
import InstrumentView from './InstrumentView';
import NameStyleToggle from './NameStyleToggle';
import NoteLadder, { type LadderItem } from './NoteLadder';
import OptionPicker from './OptionPicker';
import { CHORD_PICKER_GROUPS } from './pickerGroups';
import RootPicker from './RootPicker';
import ToggleGroup from './ToggleGroup';
import { useInstrument } from './useInstrument';

const DOUBLING_LABEL = { safe: 'Segura', careful: 'Con cuidado', avoid: 'Mejor evitar' } as const;
const DOUBLING_CLASS = { safe: 'fn-T', careful: 'fn-SD', avoid: 'fn-D' } as const;
const OMISSION_LABEL = { optional: 'Se puede quitar', depends: 'Depende', essential: 'Imprescindible' } as const;
const OMISSION_CLASS = { optional: 'fn-T', depends: 'fn-SD', essential: 'fn-D' } as const;

export default function ChordVoicing() {
    const [root, setRoot] = useState<string>('C');
    const [qualityId, setQualityId] = useState<string>('maj');
    const [doubled, setDoubled] = useState<number | null>(0);
    const [style, setStyle] = useState<NameStyle>('symbol');
    const instrument = useInstrument();
    const fmt = (n: string) => formatNote(n, style);

    const chord = useMemo(() => buildChord(root, qualityId), [root, qualityId]);
    const equivalents = useMemo(() => (chord ? equivalentChords(chord) : []), [chord]);
    if (!chord) return null;

    const base = chord.notes;
    const n = base.length;
    const d = doubled !== null && doubled < n ? doubled : null;

    const ladder = (sequence: typeof base, addedLast = false): LadderItem[] => {
        const rises = ascendingRises(sequence);
        return sequence.map((note, i) => ({
            key: `${note.name}-${i}`,
            label: roleName(note.degree),
            name: fmt(note.name),
            rise: rises[i]!,
            tone: addedLast && i === sequence.length - 1 ? 'added' : undefined,
        }));
    };

    const doubledSequence = d === null ? base : [...base, base[d]!];
    const advice = d === null ? null : doublingAdvice(base[d]!);

    // Posición abierta: la raíz, la quinta y las demás, con la tercera subida al final
    const open = n >= 3 ? [base[0]!, base[2]!, ...base.slice(3), base[1]!] : base;

    return (
        <div className="th-panel">
            <div className="th-controls">
                <RootPicker label="Raíz" value={root} onChange={setRoot} style={style} />
                <OptionPicker label="Tipo de acorde" value={qualityId} onChange={setQualityId} groups={CHORD_PICKER_GROUPS} searchable />
                <NameStyleToggle value={style} onChange={setStyle} />
            </div>

            <section className="th-card th-intro">
                <h3>Una nota puede sonar más de una vez</h3>
                <p className="th-lead">
                    El nombre de un acorde depende de <strong>qué notas distintas</strong> lleva (y de cuál suena más grave), no de cuántas
                    veces suenan. Repetir una nota no lo convierte en otro acorde.
                </p>
                <p className="th-muted">
                    Una misma nota puede sonar en varias alturas (octavas): tiene el mismo nombre, solo cambia lo grave o agudo que es.
                    Por ejemplo, una guitarra toca {formatChordSymbol('C', style)} con cinco cuerdas pero solo tres notas distintas:
                    {' '}{fmt('C')}, {fmt('E')} y {fmt('G')}, con {fmt('C')} y {fmt('E')} repetidas. Y un pianista suele tocar la raíz en la mano
                    izquierda y las tres notas en la derecha.
                </p>
                <p className="th-muted">
                    Mira dónde está cada nota de {formatChordSymbol(chord.symbol, style)} en el instrumento: aparece en muchos sitios, y elegir
                    cuáles tocar es elegir una <strong>posición</strong>.
                </p>
                <InstrumentView notes={chord.notes} style={style} instrument={instrument.instrument} tuning={instrument.tuning} />
                <div className="th-card-foot">
                    <InstrumentControls state={instrument} />
                </div>
            </section>

            <section className="th-card th-intro">
                <h3>Qué nota conviene repetir</h3>
                <p className="th-muted">
                    Elige una nota para repetirla una octava más arriba (aparece con borde punteado) y mira qué conviene.
                </p>
                <ToggleGroup<string>
                    label="Repetir"
                    value={d === null ? 'none' : String(d)}
                    onChange={(v) => setDoubled(v === 'none' ? null : Number(v))}
                    options={[
                        { value: 'none', label: 'Ninguna' },
                        ...base.map((note, i) => ({ value: String(i), label: roleName(note.degree) })),
                    ]}
                />
                <NoteLadder items={ladder(doubledSequence, d !== null)} />
                {advice && (
                    <div className="th-stack">
                        <span className={`th-chip ${DOUBLING_CLASS[advice.verdict]}`}>{DOUBLING_LABEL[advice.verdict]}</span>
                        <p className="th-muted">{advice.text}</p>
                    </div>
                )}
            </section>

            <section className="th-card th-intro">
                <h3>Qué nota se puede quitar</h3>
                <p className="th-muted">
                    Con pocas cuerdas o dedos hay que dejar alguna nota fuera. No todas valen lo mismo:
                </p>
                <div className="th-table-wrap">
                    <table className="th-table">
                        <thead><tr><th>Nota</th><th>Función</th><th>¿Se puede quitar?</th><th>Por qué</th></tr></thead>
                        <tbody>
                            {base.map((note, i) => {
                                const a = omissionAdvice(note);
                                return (
                                    <tr key={i}>
                                        <td><strong>{fmt(note.name)}</strong></td>
                                        <td>{roleName(note.degree)}</td>
                                        <td><span className={`th-chip ${OMISSION_CLASS[a.verdict]}`}>{OMISSION_LABEL[a.verdict]}</span></td>
                                        <td className="th-dim">{a.text}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="th-card th-intro">
                <h3>Posición cerrada y abierta</h3>
                <p className="th-muted">
                    Las mismas notas se pueden tocar juntas o repartidas. Ninguna es mejor: cambia el carácter.
                </p>
                <div className="th-cols">
                    <div className="th-stack">
                        <strong>Cerrada</strong>
                        <p className="th-muted">Las notas lo más juntas posible. Sonido compacto.</p>
                        <NoteLadder items={ladder(base)} />
                    </div>
                    <div className="th-stack">
                        <strong>Abierta</strong>
                        <p className="th-muted">Alguna nota sube una octava y deja huecos. Sonido amplio y resonante.</p>
                        <NoteLadder items={ladder(open)} />
                    </div>
                </div>
            </section>

            <section className="th-card th-intro">
                <h3>Mismas notas, otro nombre</h3>
                <p className="th-muted">
                    Un mismo grupo de notas se puede nombrar de más de una forma; cambia qué nota se siente como raíz.
                    Con las notas de {formatChordSymbol(chord.symbol, style)} ({base.map((x) => fmt(x.name)).join(' ')}) también puedes escribir:
                </p>
                {equivalents.length > 0 ? (
                    <div className="th-chords">
                        {equivalents.map((c) => (
                            <span key={c.symbol} className="th-chord">
                                <strong>{formatChordSymbol(c.symbol, style)}</strong>
                                <small>{c.quality.name}</small>
                            </span>
                        ))}
                    </div>
                ) : (
                    <p className="th-callout">Este acorde no tiene otro nombre con exactamente esas notas.</p>
                )}
                <p className="th-muted">
                    ¿Cuál usar? El que mejor explique el contexto: el que parte de la nota que suena en el bajo o la que hace de «hogar» en ese momento.
                </p>
            </section>

            <div className="th-folds">
                <details className="th-fold">
                    <summary>¿Y si dos notas suenan exactamente a la misma altura?</summary>
                    <div className="th-fold-body">
                        <p className="th-muted">
                            Es un unísono: no añade una nota nueva, solo suena con más fuerza o con un efecto de coro. El acorde no cambia.
                        </p>
                    </div>
                </details>
                <details className="th-fold">
                    <summary>¿Y si toco solo dos notas del acorde?</summary>
                    <div className="th-fold-body">
                        <p className="th-muted">
                            Se sigue entendiendo si están las notas importantes. Con la tercera y la séptima se reconoce casi cualquier acorde de
                            cuatro notas; con solo raíz y quinta no se sabe si es mayor o menor.
                        </p>
                    </div>
                </details>
            </div>
        </div>
    );
}