'use client';

import { useState } from 'react';
import { formatNote, type NameStyle } from '@/domain/music/core';
import NameStyleToggle from './NameStyleToggle';
import { ViewLink } from './TheoryNav';

/** Las siete notas naturales, en orden. */
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;

/** Semitonos hasta la siguiente nota natural: C→D son 2 … B→C es 1. */
const GAPS = [2, 2, 1, 2, 2, 2, 1] as const;

/** Los 12 sonidos de la octava, nombrados con sostenidos y con bemoles. */
const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;

export default function NotesGuide() {
    const [style, setStyle] = useState<NameStyle>('symbol');
    const fmt = (n: string) => formatNote(n, style);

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
                    a empezar en {fmt('C')}, pero más aguda, y la serie se repite una y otra vez. A estas siete se las
                    llama <strong>notas naturales</strong>.
                </p>

                <h3>Semitono y tono</h3>
                <p className="th-muted">
                    La distancia entre dos notas se mide en <strong>semitonos</strong>, que es el paso más pequeño de este
                    sistema. Dos semitonos forman un <strong>tono</strong>. Entre las siete naturales hay un tono casi
                    siempre, y solo dos semitonos: entre {fmt('E')} y {fmt('F')}, y entre {fmt('B')} y {fmt('C')}.
                </p>

                <div className="th-arcs" role="group" aria-label="Las siete notas con la distancia entre ellas">
                    <ol className="th-arcs-notes">
                        {Array.from({ length: 8 }, (_, i) => (
                            <li key={i}>{fmt(LETTERS[i % 7] ?? 'C')}</li>
                        ))}
                    </ol>
                    <ol className="th-arcs-gaps">
                        {GAPS.map((gap, i) => (
                            <li key={i} data-step={gap}>
                                <span className="th-arc-curve" aria-hidden="true" />
                                <strong>{gap === 1 ? '½' : '1'}</strong>
                                <small>tono</small>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            <section className="th-card th-intro">
                <h2>Notas naturales y los 12 sonidos de la octava</h2>
                <p className="th-lead">
                    Las siete notas naturales no cubren todos los sonidos de la octava. Entre ellas aparecen cinco
                    sonidos intermedios (que en un piano corresponden a las teclas negras), sumando{' '}
                    <strong>12 sonidos por octava</strong>.
                </p>

                <div className="th-cols">
                    <div className="th-mini">
                        <strong>Nota natural</strong>
                        <p className="th-muted">
                            Es una nota que se nombra solo con su nombre, sin ♯ ni ♭: {LETTERS.map(fmt).join(', ')}.
                            Son siete, y es la forma «base» de cada nota. En un piano son las teclas blancas.
                        </p>
                    </div>
                    <div className="th-mini">
                        <strong>Alteración</strong>
                        <p className="th-muted">
                            Es el signo que modifica la altura de una nota. El <strong>sostenido (♯)</strong> la sube un
                            semitono y el <strong>bemol (♭)</strong> la baja un semitono. Algunas notas alteradas, como{' '}
                            {fmt('E#')}, {fmt('Fb')}, {fmt('B#')} o {fmt('Cb')}, caen en teclas blancas del piano.
                        </p>
                    </div>
                </div>

                <ul className="th-bullets">
                    <li>
                        El <strong>sostenido (♯)</strong> sube la nota un semitono: {fmt('C')} → {fmt('C#')}.
                    </li>
                    <li>
                        El <strong>bemol (♭)</strong> la baja un semitono: {fmt('D')} → {fmt('Db')}.
                    </li>
                </ul>

                <div className="th-notes" role="list" aria-label="Los 12 sonidos de la octava">
                    {SHARPS.map((sharp, i) => {
                        const flat = FLATS[i] ?? sharp;
                        const altered = sharp !== flat;
                        return (
                            <div key={sharp} role="listitem" className={`th-note${altered ? ' altered' : ''}`}>
                                <small>{i}</small>
                                <strong>{fmt(sharp)}</strong>
                                {altered && <span className="th-dim">{fmt(flat)}</span>}
                            </div>
                        );
                    })}
                </div>
                <p className="th-muted">
                    Las fichas de color muestran los sonidos con alteraciones sencillas más habituales. El
                    número de arriba cuenta los semitonos desde {fmt('C')} (del 0 al 11): el siguiente paso es el{' '}
                    <strong>semitono 12</strong>, donde vuelve a aparecer {fmt('C')} una <strong>octava</strong> más
                    arriba.
                </p>

                <h3>Un sonido, dos nombres</h3>
                <p className="th-muted">
                    La nota entre {fmt('C')} y {fmt('D')} puede llamarse {fmt('C#')} (un semitono sobre {fmt('C')}) o{' '}
                    {fmt('Db')} (un semitono bajo {fmt('D')}). Es el mismo sonido con dos nombres, y a eso se le llama{' '}
                    <strong>enarmonía</strong>. Cuál se usa depende de la tonalidad: por ejemplo, en {fmt('F')} mayor
                    suele escribirse {fmt('Bb')} y no {fmt('A#')} para mantener una letra por grado.
                </p>

                <h3>Dobles alteraciones</h3>
                <p className="th-muted">
                    Una nota también puede llevar dos alteraciones a la vez:
                </p>
                <ul className="th-bullets">
                    <li>
                        El <strong>doble sostenido (♯♯)</strong> sube la nota dos semitonos (un tono): {fmt('F')}♯♯
                        suena igual que {fmt('G')}.
                    </li>
                    <li>
                        El <strong>doble bemol (♭♭)</strong> la baja dos semitonos: {fmt('B')}♭♭ suena igual que{' '}
                        {fmt('A')}.
                    </li>
                </ul>
                <p className="th-muted">
                    Las alteraciones sencillas también pueden caer sobre una natural: {fmt('E#')} suena como {fmt('F')},{' '}
                    {fmt('B#')} como {fmt('C')}, {fmt('Cb')} como {fmt('B')} y {fmt('Fb')} como {fmt('E')}. Son justo
                    los dos puntos donde entre naturales solo hay un semitono.
                </p>
                <p className="th-callout">
                    ¿Para qué sirven? Una escala usa cada letra una sola vez. En {fmt('G#')} mayor las notas son{' '}
                    {fmt('G#')}, {fmt('A#')}, {fmt('B#')}, {fmt('C#')}, {fmt('D#')}, {fmt('E#')} y {fmt('F')}♯♯: la
                    séptima se escribe {fmt('F')}♯♯ y no {fmt('G')}, porque la letra {fmt('G')} ya está ocupada por la
                    primera nota.
                </p>
            </section>

            <section className="th-card">
                <h2>Recuerda</h2>
                <ul className="th-bullets">
                    <li>Hay 12 sonidos por octava (7 notas naturales y 5 sonidos intermedios).</li>
                    <li>
                        Un semitono es el paso más pequeño; un tono equivale a dos semitonos (una octava son 12
                        semitonos).
                    </li>
                    <li>La enarmonía es tener dos nombres para el mismo sonido, elegido según la tonalidad.</li>
                    <li>
                        Las alteraciones simples y dobles (♯, ♭, ♯♯, ♭♭) permiten ajustar alturas y evitar repetir
                        letras en una escala.
                    </li>
                </ul>
                <p className="th-muted">
                    Siguiente: <ViewLink to="intervals" />, que miden la distancia entre dos notas. Para ver las notas
                    sobre un piano o un mástil, usa <ViewLink to="notes-instrument" />.
                </p>
            </section>
        </div>
    );
}