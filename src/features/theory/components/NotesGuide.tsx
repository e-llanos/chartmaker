'use client';

import { Fragment, useState } from 'react';
import { formatNote, parseNote, type NameStyle } from '@/domain/music/core';
import NameStyleToggle from './NameStyleToggle';
import RootPicker from './RootPicker';
import { ViewLink } from './TheoryNav';

/** Las siete notas con nombre, en orden. */
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;

/** Semitonos hasta la siguiente nota con nombre: C→D son 2 … B→C es 1. */
const GAPS = [2, 2, 1, 2, 2, 2, 1] as const;

/** Los 12 sonidos de la octava, nombrados con sostenidos y con bemoles. */
const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;

export default function NotesGuide() {
    const [root, setRoot] = useState<string>('Db');
    const [style, setStyle] = useState<NameStyle>('symbol');
    const fmt = (n: string) => formatNote(n, style);

    const pc = parseNote(root)?.pc;
    if (pc === undefined) return null;

    const isNatural = SHARPS[pc] === FLATS[pc];
    const other = root.includes('#') ? FLATS[pc] : root.includes('b') ? SHARPS[pc] : null;

    return (
        <div className="th-panel">
            <div className="th-controls">
                <NameStyleToggle value={style} onChange={setStyle} />
            </div>

            <section className="th-card th-intro">
                <h2>Las notas</h2>
                <p className="th-lead">
                    Una nota es un sonido con una altura definida: más grave o más aguda. Toda la música se arma
                    combinando notas.
                </p>

                <h3>Los siete nombres</h3>
                <p className="th-muted">
                    La música occidental usa siete nombres: {LETTERS.map(fmt).join(', ')}. Después de {fmt('B')} vuelve
                    a empezar en {fmt('C')}, pero más aguda, y la serie se repite una y otra vez.
                </p>

                <h3>Semitono y tono</h3>
                <p className="th-muted">
                    La distancia entre dos notas se mide en <strong>semitonos</strong>: el paso más pequeño que usa esta
                    música. Dos semitonos forman un <strong>tono</strong>. Entre los siete nombres hay tonos casi
                    siempre, y solo dos semitonos: entre {fmt('E')} y {fmt('F')}, y entre {fmt('B')} y {fmt('C')}.
                </p>

                <div className="th-chain" role="group" aria-label="Las siete notas con la distancia entre ellas">
                    {Array.from({ length: 8 }, (_, i) => (
                        <Fragment key={i}>
                            {i > 0 && (
                                <span className="th-step">{GAPS[i - 1] === 1 ? 'semitono' : 'tono'}</span>
                            )}
                            <div className={`th-note${i === 0 || i === 7 ? ' root' : ''}`}>
                                <strong>{fmt(LETTERS[i % 7] ?? 'C')}</strong>
                            </div>
                        </Fragment>
                    ))}
                </div>
            </section>

            <section className="th-card th-intro">
                <h2>Las notas intermedias: sostenidos y bemoles</h2>
                <p className="th-muted">
                    Donde hay un tono entero entre dos notas, queda una nota intermedia. Para nombrarla se parte de una
                    vecina:
                </p>
                <ul className="th-bullets">
                    <li>El <strong>sostenido (♯)</strong> sube la nota un semitono.</li>
                    <li>El <strong>bemol (♭)</strong> la baja un semitono.</li>
                </ul>

                <h3>Un sonido, dos nombres</h3>
                <p className="th-muted">
                    La nota entre {fmt('C')} y {fmt('D')} puede llamarse {fmt('C#')} (un semitono sobre {fmt('C')}) o{' '}
                    {fmt('Db')} (un semitono bajo {fmt('D')}). Es el mismo sonido con dos nombres, y a eso se le llama{' '}
                    <strong>enarmonía</strong>. Cuál se usa depende de la tonalidad en que estés.
                </p>

                <div className="th-controls">
                    <RootPicker label="Elige una nota" value={root} onChange={setRoot} style={style} />
                </div>
                <p className="th-callout">
                    {isNatural || !other
                        ? `${fmt(root)} es una nota natural: no tiene un segundo nombre de uso común.`
                        : `${fmt(root)} suena igual que ${fmt(other)}.`}
                </p>
            </section>

            <section className="th-card">
                <h2>Los 12 sonidos de la octava</h2>
                <p className="th-muted">
                    Contando las intermedias hay 12 sonidos distintos. Pasados los 12 semitonos, el sonido número 13 es
                    la misma nota más aguda: la <strong>octava</strong>.
                </p>
                <div className="th-table-wrap">
                    <table className="th-table">
                        <thead>
                            <tr><th>Semitono</th><th>Con sostenido</th><th>Con bemol</th></tr>
                        </thead>
                        <tbody>
                            {SHARPS.map((sharp, i) => (
                                <tr key={sharp} className={i === pc ? 'active' : undefined}>
                                    <td>{i}</td>
                                    <td><strong>{fmt(sharp)}</strong></td>
                                    <td>{SHARPS[i] === FLATS[i] ? <span className="th-dim">igual</span> : <strong>{fmt(FLATS[i] ?? '')}</strong>}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="th-card">
                <h2>Recuerda</h2>
                <ul className="th-bullets">
                    <li>Hay 7 nombres y 12 sonidos por octava.</li>
                    <li>Un semitono es el paso más pequeño; un tono son dos semitonos.</li>
                    <li>Un mismo sonido puede tener dos nombres (enarmonía).</li>
                </ul>
                <p className="th-muted">
                    Siguiente: <ViewLink to="intervals" />, que miden la distancia entre dos notas. Para ver las notas
                    sobre un piano o un mástil, usa <ViewLink to="notes-instrument" />.
                </p>
            </section>
        </div>
    );
}