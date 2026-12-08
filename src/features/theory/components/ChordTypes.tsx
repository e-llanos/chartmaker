'use client';

import { useMemo, useState } from 'react';
import { formatChordSymbol, formatNote, type NameStyle } from '@/domain/music/core';
import { buildChord, CHORD_GROUPS, CHORD_QUALITIES } from '@/domain/music/theory/chords';
import { GROUP_INTRO, QUALITY_FEEL } from '../chord-guide';
import NameStyleToggle from './NameStyleToggle';
import RootPicker from './RootPicker';
import { ViewLink } from './TheoryNav';

export default function ChordTypes() {
    const [root, setRoot] = useState<string>('C');
    const [style, setStyle] = useState<NameStyle>('symbol');
    const fmt = (n: string) => formatNote(n, style);

    const dominant = useMemo(() => buildChord(root, '7'), [root]);
    const major7 = useMemo(() => buildChord(root, 'maj7'), [root]);
    if (!dominant || !major7) return null;

    return (
        <div className="th-panel">
            <div className="th-controls">
                <RootPicker label="Raíz" value={root} onChange={setRoot} style={style} />
                <NameStyleToggle value={style} onChange={setStyle} />
            </div>

            <section className="th-card th-intro">
                <h2>Cómo leer el nombre de un acorde</h2>
                <p className="th-lead">
                    El nombre tiene dos partes: la letra es la raíz y lo que va detrás dice qué se le añade o cambia.
                </p>
                <ul className="th-bullets">
                    <li><strong>Solo la letra</strong> ({formatChordSymbol(root, style)}): tríada mayor.</li>
                    <li><strong>m</strong> ({formatChordSymbol(`${root}m`, style)}): la tercera es menor.</li>
                    <li><strong>Un número</strong> ({formatChordSymbol(`${root}7`, style)}): se añade esa nota apilando terceras (la 7 suma la séptima).</li>
                    <li><strong>maj, dim, aug, sus, add</strong>: cambian la base o dicen cómo se añade la nota.</li>
                </ul>
                <p className="th-callout">
                    <strong>Ojo con el 7.</strong> {formatChordSymbol(dominant.symbol, style)} lleva la séptima <em>menor</em> (
                    {dominant.notes.map((n) => fmt(n.name)).join(' ')}); la séptima <em>mayor</em> se escribe con maj7 (
                    {formatChordSymbol(major7.symbol, style)}: {major7.notes.map((n) => fmt(n.name)).join(' ')}). Suenan muy distinto.
                </p>
                <p className="th-muted">
                    Para ver cualquiera de estos acordes en el piano o la guitarra, usa el{' '}
                    <ViewLink to="chord-builder" />.
                </p>
            </section>

            {CHORD_GROUPS.map((g) => (
                <section key={g.id} className="th-card">
                    <h2>{g.label}</h2>
                    <p className="th-muted">{GROUP_INTRO[g.id]}</p>
                    <div className="th-qualities">
                        {CHORD_QUALITIES.filter((q) => q.group === g.id).map((q) => {
                            const c = buildChord(root, q.id);
                            if (!c) return null;
                            const feel = QUALITY_FEEL[q.id];
                            return (
                                <article key={q.id} className="th-quality">
                                    <header>
                                        <strong>{formatChordSymbol(c.symbol, style)}</strong>
                                        <span className="th-dim">{q.name}</span>
                                    </header>
                                    <div className="th-chain" role="group" aria-label={`Notas de ${formatChordSymbol(c.symbol, style)}`}>
                                        {c.notes.map((n, i) => (
                                            <div key={i} className={`th-note${i === 0 ? ' root' : ''}`}>
                                                <small>{q.formula[i] ?? n.degree}</small>
                                                <strong>{fmt(n.name)}</strong>
                                            </div>
                                        ))}
                                    </div>
                                    {feel && <p className="th-quality-feel">{feel}</p>}
                                </article>
                            );
                        })}
                    </div>
                </section>
            ))}

            <div className="th-folds">
                <details className="th-fold">
                    <summary>¿Qué significan los números de la fórmula?</summary>
                    <div className="th-fold-body">
                        <p className="th-muted">
                            Son los grados sobre la raíz: 1 es la raíz, 3 la tercera, 5 la quinta, y así. Un <strong>b</strong>
                            {' '}(bemol) baja esa nota un semitono y un <strong>#</strong> (sostenido) la sube: «b3» es una tercera menor, «#5» una quinta aumentada.
                        </p>
                    </div>
                </details>
                <details className="th-fold">
                    <summary>Diferencia entre add9 y 9</summary>
                    <div className="th-fold-body">
                        <p className="th-muted">
                            El <strong>add9</strong> añade la novena a la tríada y no lleva séptima. El <strong>9</strong> es un acorde con séptima
                            (dominante) al que se le suma la novena: apila las terceras completas hasta llegar a ella.
                        </p>
                    </div>
                </details>
            </div>
        </div>
    );
}