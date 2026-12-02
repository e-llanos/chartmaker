'use client';

import { useMemo, useState } from 'react';
import { formatNote, parseNote, spell, type NameStyle } from '@/domain/music/core';
import {
    INTERVAL_CHARACTER_HELP,
    INTERVAL_CHARACTER_LABEL,
    INTERVAL_EXTRA_RULES,
    INTERVAL_GUIDE,
    type IntervalCharacter,
} from '@/domain/music/theory/intervals';
import NameStyleToggle from './NameStyleToggle';
import RootPicker from './RootPicker';

const CHIP: Record<IntervalCharacter, string> = {
    perfect: 'fn-T',
    imperfect: 'fn-SD',
    dissonant: 'fn-D',
};

const CHARACTERS: readonly IntervalCharacter[] = ['perfect', 'imperfect', 'dissonant'];

/** Las siete notas con nombre, en el orden de la letra (C = 0 … B = 6). */
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;

const semitonesLabel = (n: number) => `${n} ${n === 1 ? 'semitono' : 'semitonos'}`;

export default function IntervalGuide() {
    const [root, setRoot] = useState('C');
    const [style, setStyle] = useState<NameStyle>('symbol');
    const [semitones, setSemitones] = useState(7);

    const rootNote = useMemo(() => parseNote(root), [root]);
    const rows = useMemo(
        () => (rootNote ? INTERVAL_GUIDE.map((info) => ({ info, note: spell(rootNote, info.token).name })) : []),
        [rootNote],
    );
    /** Los nombres de nota que se cuentan desde la de partida: del 1 al 8, sin ♯ ni ♭. */
    const named = useMemo(
        () => (rootNote ? Array.from({ length: 8 }, (_, i) => LETTERS[(rootNote.letter + i) % 7] ?? 'C') : []),
        [rootNote],
    );

    const selected = rows.find((r) => r.info.semitones === semitones);
    if (!rootNote || !selected) return null;

    const fmt = (n: string) => formatNote(n, style);
    const at = (i: number) => fmt(named[i] ?? 'C');
    const { info, note } = selected;
    const inverse = rows.find((r) => r.info.semitones === 12 - info.semitones);
    const counted = named.slice(0, info.number).map(fmt).join(', ');

    return (
        <div className="th-panel">
            <div className="th-controls">
                <RootPicker label="Nota de partida" value={root} onChange={setRoot} style={style} />
                <NameStyleToggle value={style} onChange={setStyle} />
            </div>

            <section className="th-card th-intro">
                <h2>¿Qué es un intervalo?</h2>
                <p className="th-lead">
                    Un intervalo es la distancia entre dos notas: qué tan lejos está una de la otra, de grave a agudo.
                </p>
                <p className="th-muted">
                    Da igual que suenen a la vez o una tras otra: el intervalo es el mismo.
                </p>

                <h3>Las notas de las que partimos</h3>
                <p className="th-muted">
                    La música occidental usa siete notas con nombre: {LETTERS.map(fmt).join(', ')}. Después vuelve a{' '}
                    {fmt('C')}, más aguda, y la serie se repite. Entre varias de ellas hay notas intermedias: los
                    sostenidos (♯) y los bemoles (♭).
                </p>

                <h3>Cómo se mide: en semitonos</h3>
                <p className="th-muted">
                    La unidad de medida es el <strong>semitono</strong>: el paso más pequeño entre dos notas, contando
                    también las intermedias. Entre {fmt('E')} y {fmt('F')} hay un semitono, igual que entre {fmt('B')} y{' '}
                    {fmt('C')}. Dos semitonos forman un <strong>tono</strong>. Medir un intervalo es contar cuántos
                    semitonos tiene.
                </p>

                <h3>Cómo se numera</h3>
                <p className="th-muted">
                    Para ponerle número se cuentan las notas con nombre, desde la primera hasta la segunda,{' '}
                    <strong>incluyendo ambas</strong>. El número se lee como ordinal: «2.ª» es «segunda», porque la nota
                    de llegada ocupa el segundo lugar.
                </p>

                <div className="th-chain" role="group" aria-label={`Notas con nombre desde ${fmt(root)}, numeradas del 1 al 8`}>
                    {named.map((letter, i) => (
                        <div key={i} className={`th-note${i === 0 || i === 7 ? ' root' : ''}`}>
                            <small>{i + 1}</small>
                            <strong>{fmt(letter)}</strong>
                        </div>
                    ))}
                </div>

                <p className="th-muted">
                    Desde {at(0)}: {at(1)} es la 2.ª, {at(2)} la 3.ª, y así hasta {at(7)}, la 8.ª, que es la{' '}
                    <strong>octava</strong>: la misma nota, pero más aguda. Por eso los números van del 1 al 8; más
                    allá se habla de intervalos compuestos.
                    {root.length > 1 && ` Los ♯ y ♭ de ${fmt(root)} no cambian la cuenta: solo cuentan los nombres.`}
                </p>

                <h3>Un número no alcanza</h3>
                <p className="th-muted">
                    {fmt('C')}–{fmt('E')} tiene 4 semitonos y {fmt('C')}–{fmt('Eb')} tiene 3, pero las dos son una 3.ª.
                    Por eso el nombre lleva un segundo dato: la <strong>cualidad</strong>, que indica el tamaño exacto.
                </p>

                <h3>La cualidad</h3>
                <ul className="th-bullets">
                    <li>
                        Las <strong>2.ª, 3.ª, 6.ª y 7.ª</strong> existen en dos tamaños: la <strong>mayor</strong> y la{' '}
                        <strong>menor</strong>, que es un semitono más chica.
                    </li>
                    <li>
                        Las <strong>1.ª, 4.ª, 5.ª y 8.ª</strong> tienen un solo tamaño habitual: se llaman{' '}
                        <strong>justas</strong>.
                    </li>
                </ul>

                <details className="th-fold">
                    <summary>Aumentados, disminuidos y más</summary>
                    <div className="th-fold-body">
                        <ul className="th-bullets">
                            {INTERVAL_EXTRA_RULES.map((r) => (
                                <li key={r.title}><strong>{r.title}.</strong> {r.text}</li>
                            ))}
                        </ul>
                    </div>
                </details>
            </section>

            <section className="th-card">
                <h3>Elige un intervalo desde {fmt(root)}</h3>
                <div className="th-int-grid" role="group" aria-label="Intervalos">
                    {rows.map((r) => (
                        <button
                            key={r.info.semitones}
                            type="button"
                            className="th-int-btn"
                            data-character={r.info.character}
                            aria-pressed={r.info.semitones === semitones}
                            title={r.info.name}
                            onClick={() => setSemitones(r.info.semitones)}
                        >
                            <strong>{r.info.short}</strong>
                            <small>{fmt(r.note)}</small>
                        </button>
                    ))}
                </div>

                <p className="th-muted">El color indica cómo suena el intervalo:</p>
                <ul className="th-legend" aria-label="Significado de los colores">
                    {CHARACTERS.map((c) => (
                        <li key={c}>
                            <span className="th-dot" data-character={c} aria-hidden="true" />
                            <span>
                                <strong>{INTERVAL_CHARACTER_LABEL[c]}.</strong> {INTERVAL_CHARACTER_HELP[c]}
                            </span>
                        </li>
                    ))}
                </ul>
                <p className="th-muted">
                    En teoría se llaman consonancias perfectas, consonancias imperfectas y disonancias.
                </p>
            </section>

            <section className="th-card">
                <div className="th-int-head">
                    <h2>{info.name}</h2>
                    <span className={`th-chip ${CHIP[info.character]}`}>{INTERVAL_CHARACTER_LABEL[info.character]}</span>
                </div>

                <dl className="th-facts">
                    <div><dt>Número</dt><dd>{info.number}.ª ({counted})</dd></div>
                    <div><dt>Cualidad</dt><dd>{info.quality}</dd></div>
                    <div><dt>Tamaño</dt><dd>{semitonesLabel(info.semitones)}</dd></div>
                </dl>

                <div className="th-int-pair" aria-label={`De ${fmt(root)} a ${fmt(note)}`}>
                    <div className="th-note root"><small>Desde</small><strong>{fmt(root)}</strong></div>
                    <span className="th-int-arrow">→ {semitonesLabel(info.semitones)}</span>
                    <div className="th-note"><small>{info.token}</small><strong>{fmt(note)}</strong></div>
                </div>

                <p className="th-lead">{info.simple}</p>
                <p className="th-muted">{info.feel}</p>

                <div className="th-cols">
                    <div className="th-stack">
                        <div>
                            <h3>Para qué sirve</h3>
                            <ul className="th-bullets">
                                {info.uses.map((u) => <li key={u}>{u}</li>)}
                            </ul>
                        </div>
                        {info.deeper.length > 0 && (
                            <details className="th-fold">
                                <summary>Ver más usos</summary>
                                <div className="th-fold-body">
                                    <ul className="th-bullets">
                                        {info.deeper.map((u) => <li key={u}>{u}</li>)}
                                    </ul>
                                </div>
                            </details>
                        )}
                    </div>
                    <div className="th-stack">
                        {info.ear && (
                            <div>
                                <h3>Cómo reconocerlo de oído</h3>
                                <p className="th-callout">{info.ear}</p>
                            </div>
                        )}
                        {inverse && (
                            <div>
                                <h3>Su inversión</h3>
                                <p className="th-muted">
                                    Si subes la nota grave una octava, el intervalo se da vuelta y pasa a ser una{' '}
                                    <button type="button" className="th-link"
                                        onClick={() => setSemitones(inverse.info.semitones)}>
                                        {inverse.info.name}
                                    </button>.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <section className="th-card">
                <details className="th-fold">
                    <summary>Ver todos los intervalos desde {fmt(root)} en una tabla</summary>
                    <div className="th-fold-body">
                        <div className="th-table-wrap">
                            <table className="th-table">
                                <thead>
                                    <tr><th>Intervalo</th><th>Semitonos</th><th>Nota</th><th>Cómo suena</th></tr>
                                </thead>
                                <tbody>
                                    {rows.map((r) => (
                                        <tr key={r.info.semitones}
                                            className={r.info.semitones === semitones ? 'active' : undefined}>
                                            <td>
                                                <button type="button" className="th-link"
                                                    onClick={() => setSemitones(r.info.semitones)}>
                                                    {r.info.name}
                                                </button>{' '}
                                                <span className="th-dim">({r.info.short})</span>
                                            </td>
                                            <td>{r.info.semitones}</td>
                                            <td><strong>{fmt(r.note)}</strong></td>
                                            <td className="th-dim">{INTERVAL_CHARACTER_LABEL[r.info.character]}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </details>
            </section>
        </div>
    );
}