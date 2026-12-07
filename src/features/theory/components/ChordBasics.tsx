'use client';

import { Fragment, useMemo, useState } from 'react';
import { formatChordSymbol, formatNote, type NameStyle, type SpelledNote } from '@/domain/music/core';
import { buildChord } from '@/domain/music/theory/chords';
import { roleName, stackSteps } from '@/domain/music/theory/chord-study';
import { buildScale } from '@/domain/music/theory/scales';
import NameStyleToggle from './NameStyleToggle';
import RootPicker from './RootPicker';
import { ViewLink } from './TheoryNav';

const TRIADS = [
    { id: 'maj', third: 'Mayor', fifth: 'Justa', feel: 'Luminoso y estable' },
    { id: 'min', third: 'Menor', fifth: 'Justa', feel: 'Más oscuro e íntimo' },
    { id: 'dim', third: 'Menor', fifth: 'Disminuida', feel: 'Tenso e inestable' },
    { id: 'aug', third: 'Mayor', fifth: 'Aumentada', feel: 'Inquieto, en el aire' },
] as const;

interface ChainProps {
    notes: SpelledNote[];
    fmt: (name: string) => string;
    /** Texto entre notas: por defecto, los semitonos del salto. */
    between?: (index: number) => string;
}

/** Notas del acorde con el salto que hay entre una y la siguiente. */
function Chain({ notes, fmt, between }: ChainProps) {
    const steps = stackSteps(notes);
    return (
        <div className="th-chain">
            {notes.map((n, i) => (
                <Fragment key={i}>
                    {i > 0 && <span className="th-step">{between ? between(i - 1) : `+${steps[i - 1]}`}</span>}
                    <div className={`th-note${i === 0 ? ' root' : ''}`}>
                        <small>{roleName(n.degree)}</small>
                        <strong>{fmt(n.name)}</strong>
                    </div>
                </Fragment>
            ))}
        </div>
    );
}

export default function ChordBasics() {
    const [root, setRoot] = useState<string>('C');
    const [style, setStyle] = useState<NameStyle>('symbol');
    const fmt = (n: string) => formatNote(n, style);

    const major = useMemo(() => buildChord(root, 'maj'), [root]);
    const seventh = useMemo(() => buildChord(root, 'maj7'), [root]);
    const scale = useMemo(() => buildScale(root, 'major'), [root]);
    if (!major || !seventh || !scale) return null;

    const [n1, n2, n3, n4, n5] = scale.notes.map((n) => n.name);

    return (
        <div className="th-panel">
            <div className="th-controls">
                <RootPicker label="Raíz" value={root} onChange={setRoot} style={style} />
                <NameStyleToggle value={style} onChange={setStyle} />
            </div>

            <section className="th-card th-intro">
                <h2>1. Qué es un acorde</h2>
                <p className="th-lead">
                    Un acorde es un grupo de notas que suenan a la vez. Con dos notas tienes un intervalo; con tres o más,
                    un acorde.
                </p>
                <ul className="th-bullets">
                    <li>Cada acorde tiene un <strong>nombre</strong> («{formatChordSymbol(root, style)}», «{formatChordSymbol(`${root}m7`, style)}») que dice qué notas lleva.</li>
                    <li>Puedes tocar las notas <strong>juntas</strong> o <strong>una tras otra</strong> (un arpegio): sigue siendo el mismo acorde.</li>
                    <li>Sirve para <strong>acompañar</strong>: va debajo de la melodía y marca en qué armonía estamos.</li>
                </ul>
            </section>

            <section className="th-card th-intro">
                <h2>2. La receta: apilar terceras</h2>
                <p className="th-lead">
                    Casi todos los acordes se construyen igual: eliges una nota de partida y le apilas otras saltando de una en una.
                </p>
                <p className="th-muted">
                    Una <strong>tercera</strong> es un salto de tres notas contando la de partida: de {fmt(n1 ?? '')} a {fmt(n3 ?? '')} pasas por {fmt(n1 ?? '')},
                    {' '}{fmt(n2 ?? '')}, {fmt(n3 ?? '')}. Si apilas dos terceras seguidas tienes tres notas: {fmt(n1 ?? '')} ({fmt(n2 ?? '')}) {fmt(n3 ?? '')} ({fmt(n4 ?? '')}) {fmt(n5 ?? '')}.
                    En paréntesis, las notas que te saltas.
                </p>
                <Chain notes={major.notes} fmt={fmt} between={() => '3.ª'} />
                <ol className="th-rules">
                    <li><span><strong>Raíz.</strong> La nota de partida: da el nombre al acorde.</span></li>
                    <li><span><strong>Tercera.</strong> La del medio: decide si el acorde suena mayor o menor.</span></li>
                    <li><span><strong>Quinta.</strong> La que cierra: le da firmeza.</span></li>
                </ol>
                <p className="th-callout">
                    Pruébalo con cualquier acorde en el <ViewLink to="chord-builder" />.
                </p>
            </section>

            <section className="th-card th-intro">
                <h2>3. Las cuatro tríadas</h2>
                <p className="th-lead">Una tríada es un acorde de tres notas. Hay cuatro, y solo cambia el tamaño de las terceras.</p>
                <p className="th-muted">
                    Para compararlas medimos los saltos en <strong>semitonos</strong> (la distancia más pequeña entre
                    dos notas, que se explica en <ViewLink to="notes-basics" />).
                </p>
                <div className="th-triads">
                    {TRIADS.map((t) => {
                        const c = buildChord(root, t.id);
                        if (!c) return null;
                        const steps = stackSteps(c.notes);
                        const thirdSemis = steps[0] ?? 0;
                        const fifthSemis = thirdSemis + (steps[1] ?? 0);
                        return (
                            <article key={t.id} className="th-triad">
                                <header>
                                    <strong>{formatChordSymbol(c.symbol, style)}</strong>
                                    <span className="th-dim">{c.quality.name}</span>
                                </header>
                                <Chain notes={c.notes} fmt={fmt} />
                                <dl className="th-triad-facts">
                                    <div>
                                        <dt>Tercera</dt>
                                        <dd>{t.third} <span className="th-dim">· {thirdSemis} semitonos</span></dd>
                                    </div>
                                    <div>
                                        <dt>Quinta</dt>
                                        <dd>{t.fifth} <span className="th-dim">· {fifthSemis} semitonos</span></dd>
                                    </div>
                                </dl>
                                <p className="th-triad-feel">{t.feel}</p>
                            </article>
                        );
                    })}
                </div>
                <ul className="th-bullets">
                    <li><strong>Tercera mayor</strong> = 4 semitonos (luminosa). <strong>Tercera menor</strong> = 3 semitonos (más oscura).</li>
                    <li><strong>Quinta justa</strong> = 7 semitonos (estable). <strong>Disminuida</strong> = 6 (tensa). <strong>Aumentada</strong> = 8 (inquieta).</li>
                </ul>
            </section>

            <section className="th-card th-intro">
                <h2>4. Más allá de tres notas</h2>
                <p className="th-lead">Si sigues apilando terceras, cada nota nueva añade color: la séptima (4 notas), la novena (5)…</p>
                <Chain notes={seventh.notes} fmt={fmt} between={() => '3.ª'} />
                <p className="th-muted">
                    Este es {formatChordSymbol(seventh.symbol, style)}: la tríada mayor más una tercera encima. Los distintos tipos
                    de séptimas, novenas y otros colores están en <ViewLink to="chord-types" />.
                </p>
            </section>

            <div className="th-folds">
                <details className="th-fold">
                    <summary>¿Qué pasa con solo dos notas?</summary>
                    <div className="th-fold-body">
                        <p className="th-muted">
                            Raíz y quinta, sin tercera, forman un acorde de quinta: {formatChordSymbol(`${root}5`, style)}.
                            No es mayor ni menor porque falta la nota que lo decide. Se explica en <ViewLink to="chord-types" />.
                        </p>
                    </div>
                </details>
                <details className="th-fold">
                    <summary>¿Por qué terceras y no otros saltos?</summary>
                    <div className="th-fold-body">
                        <p className="th-muted">
                            Es la convención de la música occidental: las terceras apiladas dan acordes estables y con un carácter claro.
                            Existen acordes armados con otros saltos (por cuartas, por ejemplo) que suenan más abiertos y modernos;
                            los suspendidos ya se acercan a eso.
                        </p>
                    </div>
                </details>
                <details className="th-fold">
                    <summary>Raíz y nota más grave no son lo mismo</summary>
                    <div className="th-fold-body">
                        <p className="th-muted">
                            La raíz es la nota que da nombre al acorde; la más grave es la que suena abajo. Suelen coincidir, y cuando
                            no, el acorde está <strong>invertido</strong>. Lo vemos en <ViewLink to="chord-inversions" />.
                        </p>
                    </div>
                </details>
            </div>
        </div>
    );
}