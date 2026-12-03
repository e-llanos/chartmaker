'use client';

import { useMemo, useState } from 'react';
import { formatChordSymbol, formatNote, type NameStyle } from '@/domain/music/core';
import { buildChord } from '@/domain/music/theory/chords';
import {
    ascendingRises, figuredBass, INVERSION_LABELS, invertedNotes, roleName,
} from '@/domain/music/theory/chord-study';
import NameStyleToggle from './NameStyleToggle';
import NoteLadder from './NoteLadder';
import OptionPicker from './OptionPicker';
import { CHORD_PICKER_GROUPS } from './pickerGroups';
import RootPicker from './RootPicker';
import ToggleGroup from './ToggleGroup';
import { ViewLink } from './TheoryNav';

export default function ChordInversions() {
    const [root, setRoot] = useState<string>('C');
    const [qualityId, setQualityId] = useState<string>('maj');
    const [inversion, setInversion] = useState<number>(1);
    const [style, setStyle] = useState<NameStyle>('symbol');
    const fmt = (n: string) => formatNote(n, style);

    const chord = useMemo(() => buildChord(root, qualityId), [root, qualityId]);
    if (!chord) return null;

    const n = chord.notes.length;
    const inv = Math.min(inversion, n - 1);
    const ordered = invertedNotes(chord, inv);
    const rises = ascendingRises(ordered);
    const bass = ordered[0]!;
    const base = formatChordSymbol(chord.symbol, style);
    const withBass = (i: number) => (i === 0 ? base : `${base}/${fmt(chord.notes[i]!.name)}`);

    return (
        <div className="th-panel">
            <div className="th-controls">
                <RootPicker label="Raíz" value={root} onChange={setRoot} style={style} />
                <OptionPicker label="Tipo de acorde" value={qualityId} onChange={setQualityId} groups={CHORD_PICKER_GROUPS} searchable />
                <NameStyleToggle value={style} onChange={setStyle} />
            </div>

            <section className="th-card th-intro">
                <h2>Qué es una inversión</h2>
                <p className="th-lead">
                    Un acorde se define por sus notas, no por el orden en que suenan. Si la nota más grave es otra y no la raíz,
                    el acorde está invertido: es el mismo acorde, con las mismas notas.
                </p>
                <p className="th-muted">
                    Para invertirlo tomas la nota más grave y la subes una <strong>octava</strong> (la misma nota, pero más aguda).
                    Así la siguiente pasa a ser la más grave. Pruébalo:
                </p>
                <ToggleGroup<string>
                    label="Inversión"
                    value={String(inv)}
                    onChange={(v) => setInversion(Number(v))}
                    options={INVERSION_LABELS.slice(0, n).map((label, i) => ({ value: String(i), label }))}
                />
                <div className="th-card-body">
                    <h2>{withBass(inv)}</h2>
                    <p className="th-muted">
                        {INVERSION_LABELS[inv]}: el bajo es {fmt(bass.name)} ({roleName(bass.degree).toLowerCase()}).
                    </p>
                </div>
                <NoteLadder
                    items={ordered.map((note, i) => ({
                        key: `${note.name}-${i}`,
                        label: roleName(note.degree),
                        name: fmt(note.name),
                        rise: rises[i]!,
                        tone: i === 0 ? 'bass' : undefined,
                    }))}
                />
                <p className="th-callout">
                    La nota resaltada es la que suena más grave (el bajo). Las notas son las mismas en todas las inversiones.
                </p>
            </section>

            <section className="th-card">
                <h2>Todas las inversiones de {base}</h2>
                <div className="th-table-wrap">
                    <table className="th-table">
                        <thead>
                            <tr><th>Inversión</th><th>Bajo</th><th>Cifrado</th><th>Bajo cifrado</th></tr>
                        </thead>
                        <tbody>
                            {chord.notes.map((note, i) => (
                                <tr key={i} className={i === inv ? 'active' : undefined}>
                                    <td>
                                        <button type="button" className="th-link" onClick={() => setInversion(i)}>
                                            {INVERSION_LABELS[i]}
                                        </button>
                                    </td>
                                    <td>{fmt(note.name)} <span className="th-dim">({roleName(note.degree).toLowerCase()})</span></td>
                                    <td><strong>{withBass(i)}</strong></td>
                                    <td className="th-dim">{figuredBass(chord, i) ?? '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="th-card th-intro">
                <h2>Para qué sirven</h2>
                <ul className="th-bullets">
                    <li><strong>Un bajo que se mueve suave.</strong> Invertir permite que la nota grave avance de una en una en vez de dar saltos.</li>
                    <li><strong>Otro color.</strong> La primera inversión suena más ligera; la segunda suena menos firme y suele pedir resolver.</li>
                    <li><strong>Comodidad.</strong> Según el instrumento, una inversión puede ser mucho más fácil de tocar que la posición fundamental.</li>
                </ul>
            </section>

            <section className="th-card">
                <p className="th-muted">
                    Siguiente: <ViewLink to="chord-voicing" />. Para ver los acordes en el instrumento, usa el{' '}
                    <ViewLink to="chord-builder" />.
                </p>
            </section>

            <div className="th-folds">
                <details className="th-fold">
                    <summary>Cómo se escribe: «do sobre mi» (C/E)</summary>
                    <div className="th-fold-body">
                        <p className="th-muted">
                            Se escribe el acorde, una barra y la nota del bajo: {formatChordSymbol('C', style)}/{formatNote('E', style)} se lee
                            «{formatNote('C', style)} sobre {formatNote('E', style)}». Lo de la izquierda es el acorde; lo de la derecha, la nota más grave.
                        </p>
                    </div>
                </details>
                <details className="th-fold">
                    <summary>No toda barra es una inversión</summary>
                    <div className="th-fold-body">
                        <p className="th-muted">
                            Si la nota del bajo es una de las notas del acorde, es una inversión ({formatChordSymbol('C', style)}/{formatNote('E', style)}).
                            Si no lo es ({formatChordSymbol('C', style)}/{formatNote('D', style)}), ya no hablamos de inversión: es el mismo
                            acorde sobre un bajo «ajeno», que le da un color distinto.
                        </p>
                    </div>
                </details>
                <details className="th-fold">
                    <summary>Los números del bajo cifrado (6, 6/4…)</summary>
                    <div className="th-fold-body">
                        <p className="th-muted">
                            En la teoría clásica la inversión se indica con números que miden los intervalos que hay sobre el bajo.
                            En una tríada: <strong>6</strong> es la primera inversión y <strong>6/4</strong> la segunda. En una séptima:
                            {' '}<strong>7</strong> (fundamental), <strong>6/5</strong>, <strong>4/3</strong> y <strong>2</strong>.
                        </p>
                    </div>
                </details>
            </div>
        </div>
    );
}