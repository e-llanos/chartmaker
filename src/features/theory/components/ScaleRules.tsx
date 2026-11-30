'use client';

import { Fragment, useMemo, useState } from 'react';
import { formatNote, parseDegree, type NameStyle } from '@/domain/music/core';
import { buildScale, stepLabel } from '@/domain/music/theory/scales';
import NameStyleToggle from './NameStyleToggle';
import RootPicker from './RootPicker';
import ScalePicker from './ScalePicker';

const MAJOR_DEGREES = [1, 2, 3, 4, 5, 6, 7];

export default function ScaleRules() {
    const [root, setRoot] = useState('C');
    const [scaleId, setScaleId] = useState('natural-minor');
    const [style, setStyle] = useState<NameStyle>('symbol');

    const scale = useMemo(() => buildScale(root, scaleId), [root, scaleId]);
    if (!scale) return null;

    const fmt = (n: string) => formatNote(n, style);
    const altered = scale.def.formula.filter((t) => (parseDegree(t)?.alt ?? 0) !== 0);
    const present = new Set(scale.def.formula.map((t) => parseDegree(t)?.degree));
    const omitted = MAJOR_DEGREES.filter((n) => !present.has(n));
    const total = scale.steps.reduce((a, b) => a + b, 0);

    return (
        <div className="th-panel">
            <section className="th-card">
                <h2>Qué es una escala</h2>
                <p className="th-lead">
                    Una escala es un grupo de notas ordenadas de grave a agudo que se repite en cada octava.
                </p>
                <p className="th-muted">
                    La primera nota se llama <strong>tónica</strong> y le da el nombre (C mayor, A menor…). Lo que
                    distingue a una escala de otra es el patrón de distancias entre sus notas: cambiar la tónica
                    traslada la escala, cambiar el patrón crea otra distinta.
                </p>
                <p className="th-muted">
                    Cada nota de la escala tiene un número: su <strong>grado</strong>. La tónica es el grado 1, la
                    siguiente el 2, y así hasta el 7. En la pestaña «Grados» se ve en detalle.
                </p>
                <h3>Dos formas de describirla</h3>
                <div className="th-cols">
                    <div>
                        <p className="th-muted">
                            <strong>Por pasos.</strong> Se anota la distancia entre notas seguidas: <strong>T</strong> es
                            un tono (2 semitonos) y <strong>S</strong> un semitono. Mayor:{' '}
                            <strong>T T S T T T S</strong>. Menor natural: <strong>T S T T S T T</strong>.
                        </p>
                    </div>
                    <div>
                        <p className="th-muted">
                            <strong>Por fórmula.</strong> Se anotan los grados comparados con la escala mayor. Mayor:{' '}
                            <strong>1 2 3 4 5 6 7</strong>. Menor natural: <strong>1 2 b3 4 5 b6 b7</strong>. Sirve para
                            cualquier tónica.
                        </p>
                    </div>
                </div>
            </section>

            <div className="th-controls">
                <RootPicker label="Tónica" value={root} onChange={setRoot} style={style} />
                <ScalePicker value={scaleId} onChange={setScaleId} />
                <NameStyleToggle value={style} onChange={setStyle} />
            </div>

            <section className="th-card">
                <h2>{fmt(scale.root)} {scale.def.name.toLowerCase()}, paso a paso</h2>
                <p className="th-muted">
                    Cada nota con su número de grado. Entre ellas, la distancia: <strong>T</strong> es un tono y{' '}
                    <strong>S</strong> un semitono.
                </p>

                <div className="th-chain" role="group" aria-label="Notas y pasos de la escala">
                    {scale.notes.map((n, i) => (
                        <Fragment key={i}>
                            <div className={`th-note${i === 0 ? ' root' : ''}`}>
                                <small>{n.degree}</small>
                                <strong>{fmt(n.name)}</strong>
                            </div>
                            <span className="th-step" data-step={scale.steps[i]}
                                title={`${scale.steps[i]} ${scale.steps[i] === 1 ? 'semitono' : 'semitonos'}`}>
                                {stepLabel(scale.steps[i] ?? 0)}
                            </span>
                        </Fragment>
                    ))}
                    <div className="th-note root">
                        <small>8</small>
                        <strong>{fmt(scale.root)}</strong>
                    </div>
                </div>

                <dl className="th-facts">
                    <div><dt>Fórmula</dt><dd>{scale.def.formula.join(' ')}</dd></div>
                    <div><dt>Suma de pasos</dt><dd>{total} semitonos</dd></div>
                    <div><dt>Notas distintas a la mayor</dt><dd>{altered.length ? altered.join(' ') : 'Ninguna'}</dd></div>
                    <div><dt>Grados que no tiene</dt><dd>{omitted.length ? omitted.join(' ') : 'Ninguno'}</dd></div>
                </dl>
            </section>

            <section className="th-card">
                <h2>Cómo se construye una escala</h2>
                <p className="th-muted">Cuatro ideas bastan para armar cualquier escala.</p>
                <ol className="th-rules">
                    <li>
                        <div>
                            <strong>Parte de la tónica.</strong> Es el grado 1. Desde ahí se van sumando los pasos del
                            patrón.
                        </div>
                    </li>
                    <li>
                        <div>
                            <strong>Cierra en la octava.</strong> Una escala de siete notas siempre suma 12 semitonos:
                            al terminar vuelves a la tónica, una octava más arriba.
                        </div>
                    </li>
                    <li>
                        <div>
                            <strong>Una letra distinta por nota.</strong> Se usan las letras en orden (C D E F G A B).
                            Por eso G mayor lleva <strong>F♯</strong> y no G♭: G♭ repetiría la letra G y se saltaría la F.
                        </div>
                    </li>
                    <li>
                        <div>
                            <strong>Las demás escalas salen de la mayor.</strong> Se parte de{' '}
                            <strong>1 2 3 4 5 6 7</strong> y se cambia lo necesario: bajar el 3.º da el color menor;
                            subir el 4.º, el lidio.
                        </div>
                    </li>
                </ol>

                <details className="th-fold">
                    <summary>Para ir más a fondo</summary>
                    <div className="th-fold-body">
                        <ol className="th-rules more">
                            <li>
                                <div>
                                    <strong>La letra decide el ♯ o el ♭.</strong> No lo decide el sonido: F♯ y G♭ suenan
                                    igual, pero se escriben distinto según la escala. A veces aparecen dobles
                                    alteraciones; es normal.
                                </div>
                            </li>
                            <li>
                                <div>
                                    <strong>Los modos son rotaciones.</strong> Son la misma escala empezando en otra
                                    nota. Si tocas las notas de C mayor empezando desde A, obtienes A menor: las mismas
                                    notas con otro centro (la menor natural es la mayor desde el grado 6).
                                </div>
                            </li>
                            <li>
                                <div>
                                    <strong>Las pentatónicas omiten notas.</strong> Tienen cinco notas: se quitan las que
                                    forman semitonos con sus vecinas (el 4.º y el 7.º en la mayor).
                                </div>
                            </li>
                        </ol>
                    </div>
                </details>
            </section>
        </div>
    );
}