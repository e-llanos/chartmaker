'use client';

import { useMemo, useState } from 'react';
import { buildChord, CHORD_QUALITIES } from '@/domain/music/theory/chords';
import { formatChordSymbol, formatNote, intervalName, type NameStyle } from '@/domain/music/core';
import { overAltered, simplerChord } from '@/domain/music/theory/spelling';
import NameStyleToggle from './NameStyleToggle';
import InstrumentControls from './InstrumentControls';
import InstrumentView from './InstrumentView';
import { useInstrument } from './useInstrument';
import RootPicker from './RootPicker';
import SpellingNotice from './SpellingNotice';
import OptionPicker from './OptionPicker';
import { ViewLink } from './TheoryNav';
import { CHORD_PICKER_GROUPS } from './pickerGroups';

export default function ChordBuilder() {
    const [root, setRoot] = useState<string>('C');
    const [quality, setQuality] = useState<string>('maj');
    const [style, setStyle] = useState<NameStyle>('symbol');
    const instrument = useInstrument();

    const chord = useMemo(() => buildChord(root, quality), [root, quality]);
    const simpler = useMemo(() => (chord ? simplerChord(chord) : null), [chord]);
    if (!chord) return null;

    const fmt = (n: string) => formatNote(n, style);

    return (
        <div className="th-panel">
            <div className="th-controls">
                <RootPicker label="Raíz" value={root} onChange={setRoot} style={style} />
                <OptionPicker
                    label="Tipo de acorde"
                    value={quality}
                    onChange={setQuality}
                    groups={CHORD_PICKER_GROUPS}
                    searchable
                />
                <NameStyleToggle value={style} onChange={setStyle} />
            </div>

            <p className="th-muted">
                Para entender qué estás viendo: <ViewLink to="chord-basics" /> y <ViewLink to="chord-types" />.
            </p>

            {simpler && (
                <SpellingNotice actionLabel={`Ver desde ${fmt(simpler.root)}`} onAction={() => setRoot(simpler.root)}>
                    Este acorde lleva dobles o triples alteraciones ({overAltered(chord.notes.map((n) => n.name)).map(fmt).join(', ')}).
                    Es correcto en teoría, pero en la práctica se escribe desde su equivalente enarmónico:{' '}
                    <strong>{formatChordSymbol(simpler.root + chord.quality.symbol, style)}</strong>.
                </SpellingNotice>
            )}

            <section className="th-card">
                <div>
                    <h2>{formatChordSymbol(chord.symbol, style)}</h2>
                    <p className="th-muted">{chord.quality.name}</p>
                </div>

                <div className="th-notes">
                    {chord.notes.map((n, i) => (
                        <div key={i} className={`th-note${i === 0 ? ' root' : ''}`} title={intervalName(n.degree)}>
                            <small>{n.degree}</small>
                            <strong>{fmt(n.name)}</strong>
                        </div>
                    ))}
                </div>

                <dl className="th-facts">
                    <div><dt>Fórmula</dt><dd>{chord.quality.formula.join(' ')}</dd></div>
                    <div><dt>Intervalos</dt><dd>{chord.notes.map((n) => intervalName(n.degree)).join(' · ')}</dd></div>
                </dl>

                <InstrumentView notes={chord.notes} style={style} instrument={instrument.instrument} tuning={instrument.tuning} />
                <div className="th-card-foot">
                    <InstrumentControls state={instrument} />
                </div>
            </section>

            <section className="th-card">
                <h2>Todos los tipos sobre {fmt(root)}</h2>
                <div className="th-invs" role="group" aria-label={`Tipos de acorde sobre ${fmt(root)}`}>
                    {CHORD_QUALITIES.map((q) => {
                        const c = buildChord(root, q.id);
                        if (!c) return null;
                        return (
                            <button
                                key={q.id}
                                type="button"
                                className="th-inv"
                                aria-pressed={q.id === quality}
                                onClick={() => setQuality(q.id)}
                            >
                                <span className="th-inv-name">{q.name}</span>
                                <strong className="th-inv-symbol">{formatChordSymbol(c.symbol, style)}</strong>
                                <span className="th-inv-line">{c.notes.map((n) => fmt(n.name)).join(' – ')}</span>
                                <span className="th-inv-line th-dim">Fórmula: {q.formula.join(' ')}</span>
                            </button>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}