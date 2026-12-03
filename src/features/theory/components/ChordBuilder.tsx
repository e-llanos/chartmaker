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
                <h3>Todos los tipos sobre {fmt(root)}</h3>
                <div className="th-table-wrap">
                    <table className="th-table">
                        <thead><tr><th>Cifrado</th><th>Nombre</th><th>Fórmula</th><th>Notas</th></tr></thead>
                        <tbody>
                            {CHORD_QUALITIES.map((q) => {
                                const c = buildChord(root, q.id);
                                if (!c) return null;
                                return (
                                    <tr key={q.id} className={q.id === quality ? 'active' : undefined}>
                                        <td>
                                            <button type="button" className="th-link" onClick={() => setQuality(q.id)}>
                                                {formatChordSymbol(c.symbol, style)}
                                            </button>
                                        </td>
                                        <td>{q.name}</td>
                                        <td className="th-dim">{q.formula.join(' ')}</td>
                                        <td className="th-dim">{c.notes.map((n) => fmt(n.name)).join(' – ')}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}