'use client';

import { Fragment, useMemo, useState } from 'react';
import { formatNote, parseDegree, type NameStyle } from '@/domain/music/core';
import { buildScale, stepLabel, type BuiltScale } from '@/domain/music/theory/scales';
import NameStyleToggle from './NameStyleToggle';
import RootPicker from './RootPicker';
import ScalePicker from './ScalePicker';

const MAJOR_DEGREES = [1, 2, 3, 4, 5, 6, 7];
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;

interface ScaleChainProps {
    scale: BuiltScale;
    fmt: (n: string) => string;
    /** Texto del paso entre dos notas: "+2" o "T". */
    stepText: (semitones: number) => string;
    label: string;
}

/** Las notas de la escala con la distancia que hay entre cada una y la siguiente. */
function ScaleChain({ scale, fmt, stepText, label }: ScaleChainProps) {
    return (
        <div className="th-chain" role="group" aria-label={label}>
            {scale.notes.map((n, i) => {
                const step = scale.steps[i] ?? 0;
                return (
                    <Fragment key={i}>
                        <div className={`th-note${i === 0 ? ' root' : ''}`}>
                            <small>{n.degree}</small>
                            <strong>{fmt(n.name)}</strong>
                        </div>
                        <span className="th-step" data-step={step}
                            title={`${step} ${step === 1 ? 'semitono' : 'semitonos'}`}>
                            {stepText(step)}
                        </span>
                    </Fragment>
                );
            })}
            <div className="th-note root">
                <small>8</small>
                <strong>{fmt(scale.root)}</strong>
            </div>
        </div>
    );
}

export default function ScaleRules() {
    const [root, setRoot] = useState('C');
    const [scaleId, setScaleId] = useState('natural-minor');
    const [style, setStyle] = useState<NameStyle>('symbol');

    const major = useMemo(() => buildScale(root, 'major'), [root]);
    const scale = useMemo(() => buildScale(root, scaleId), [root, scaleId]);
    if (!major || !scale) return null;

    const fmt = (n: string) => formatNote(n, style);
    const majorTotal = major.steps.reduce((a, b) => a + b, 0);

    const altered = scale.def.formula.filter((t) => (parseDegree(t)?.alt ?? 0) !== 0);
    const present = new Set(scale.def.formula.map((t) => parseDegree(t)?.degree));
    const omitted = MAJOR_DEGREES.filter((n) => !present.has(n));
    const total = scale.steps.reduce((a, b) => a + b, 0);

    const changes = [
        altered.length > 0 && `Respecto a la mayor, cambia: ${altered.join(' ')}.`,
        omitted.length > 0 && `No tiene los grados ${omitted.join(' ')}.`,
    ].filter(Boolean);

    return (
        <div className="th-panel">
            <div className="th-controls">
                <RootPicker label="Tónica" value={root} onChange={setRoot} style={style} />
                <NameStyleToggle value={style} onChange={setStyle} />
            </div>

            <section className="th-card th-intro">
                <h2>Qué es una escala</h2>
                <p className="th-lead">
                    Una escala es una selección de notas, ordenadas de grave a agudo, que se repite en cada octava.
                </p>
                <p className="th-muted">
                    De las 12 notas que existen, cada escala elige algunas. Cuáles elige lo decide un patrón de
                    distancias. La primera nota se llama <strong>tónica</strong> y le da el nombre: {fmt('C')} mayor,{' '}
                    {fmt('A')} menor…
                </p>
            </section>

            <section className="th-card th-intro">
                <h2>Cómo se construye, paso a paso</h2>
                <p className="th-muted">
                    Veámoslo con la escala mayor desde {fmt(root)}. Cambia la tónica arriba para verla desde otra nota.
                </p>

                <ol className="th-rules">
                    <li>
                        <div>
                            <strong>Elige la nota de partida.</strong> Es la tónica. Aquí: {fmt(root)}.
                        </div>
                    </li>
                    <li>
                        <div>
                            <strong>Aplica el patrón de distancias.</strong> En la escala mayor siempre es el mismo:
                            2, 2, 1, 2, 2, 2 y 1 semitonos. Se escribe <strong>T T S T T T S</strong>, donde{' '}
                            <strong>T</strong> es un tono (2 semitonos) y <strong>S</strong> un semitono (1).
                        </div>
                    </li>
                    <li>
                        <div>
                            <strong>Suma las distancias, una tras otra.</strong> Cada resultado es la siguiente nota de
                            la escala.
                        </div>
                    </li>
                </ol>

                <ScaleChain
                    scale={major}
                    fmt={fmt}
                    stepText={(n) => `+${n}`}
                    label={`Escala de ${fmt(root)} mayor: notas y semitonos entre ellas`}
                />

                <p className="th-muted">
                    <strong>Para comprobarlo:</strong> al terminar llegas otra vez a {fmt(root)}, una octava más
                    arriba. Los pasos suman {major.steps.join(' + ')} = {majorTotal} semitonos, justo una octava. Si
                    no suman 12, la escala quedó mal construida.
                </p>
            </section>

            <section className="th-card th-intro">
                <h2>Dos formas de anotar el patrón</h2>
                <div className="th-cols">
                    <div>
                        <h3>Por pasos</h3>
                        <p className="th-muted">
                            Es lo que acabas de usar: las distancias entre notas seguidas, con <strong>T</strong> (tono)
                            y <strong>S</strong> (semitono). Mayor: <strong>T T S T T T S</strong>. Menor natural:{' '}
                            <strong>T S T T S T T</strong>.
                        </p>
                    </div>
                    <div>
                        <h3>Por fórmula</h3>
                        <p className="th-muted">
                            Cada nota de la escala tiene un número, su <strong>grado</strong>: la tónica es el 1, la
                            siguiente el 2, y así hasta el 7. La fórmula compara cada grado con la escala mayor: si la
                            nota queda un semitono más abajo, el número lleva una <strong>b</strong>; si queda un
                            semitono más arriba, un <strong>#</strong>.
                        </p>
                        <p className="th-muted">
                            Mayor: <strong>1 2 3 4 5 6 7</strong>. Menor natural: <strong>1 2 b3 4 5 b6 b7</strong>.
                            Sirve para cualquier tónica.
                        </p>
                    </div>
                </div>
            </section>

            <section className="th-card th-intro">
                <h2>Prueba con otras escalas</h2>
                <p className="th-muted">
                    Elige una escala y mira cómo cambia el patrón respecto a la mayor.
                </p>
                <div className="th-controls">
                    <ScalePicker value={scaleId} onChange={setScaleId} />
                </div>

                <h3>{fmt(scale.root)} {scale.def.name.toLowerCase()}</h3>
                <ScaleChain
                    scale={scale}
                    fmt={fmt}
                    stepText={(n) => stepLabel(n)}
                    label={`Escala de ${fmt(scale.root)} ${scale.def.name.toLowerCase()}: notas y pasos entre ellas`}
                />

                <dl className="th-facts">
                    <div><dt>Pasos</dt><dd>{scale.steps.map((s) => stepLabel(s)).join(' ')}</dd></div>
                    <div><dt>Fórmula</dt><dd>{scale.def.formula.join(' ')}</dd></div>
                </dl>

                {scaleId === 'major' ? (
                    <p className="th-muted">Esta es la escala mayor: la referencia con la que se comparan las demás.</p>
                ) : (
                    changes.length > 0 && <p className="th-muted">{changes.join(' ')}</p>
                )}

                <details className="th-fold">
                    <summary>Más datos de esta escala</summary>
                    <div className="th-fold-body">
                        <dl className="th-facts">
                            <div><dt>Suma de los pasos</dt><dd>{total} semitonos</dd></div>
                            <div>
                                <dt>Notas distintas a la mayor</dt>
                                <dd>{altered.length ? altered.join(' ') : 'Ninguna'}</dd>
                            </div>
                            <div>
                                <dt>Grados que no tiene</dt>
                                <dd>{omitted.length ? omitted.join(' ') : 'Ninguno'}</dd>
                            </div>
                        </dl>
                    </div>
                </details>
            </section>

            <section className="th-card">
                <h2>Reglas para construir escalas</h2>
                <ol className="th-rules">
                    <li>
                        <div>
                            <strong>Una tónica y un patrón.</strong> Toda escala parte de una nota y sigue un patrón
                            fijo de distancias. Cambiar la tónica traslada la escala; cambiar el patrón crea otra
                            distinta.
                        </div>
                    </li>
                    <li>
                        <div>
                            <strong>Cierran en la octava.</strong> Los pasos de una escala de siete notas suman siempre
                            12 semitonos: al terminar vuelves a la tónica, una octava más arriba.
                        </div>
                    </li>
                    <li>
                        <div>
                            <strong>Las demás salen de la mayor.</strong> Se parte de <strong>1 2 3 4 5 6 7</strong> y se
                            cambia lo necesario: bajar el 3.º le da el color menor; subir el 4.º, el lidio.
                        </div>
                    </li>
                </ol>

                <details className="th-fold">
                    <summary>Para ir más a fondo</summary>
                    <div className="th-fold-body">
                        <ol className="th-rules more">
                            <li>
                                <div>
                                    <strong>Una letra distinta por nota.</strong> Se usan las letras en orden (
                                    {LETTERS.map(fmt).join(' ')}). Por eso {fmt('G')} mayor lleva {fmt('F#')} y no{' '}
                                    {fmt('Gb')}: {fmt('Gb')} repetiría la letra {fmt('G')} y se saltaría la {fmt('F')}.
                                    {' '}{fmt('F#')} y {fmt('Gb')} suenan igual, pero se escriben distinto según la
                                    escala. A veces aparecen dobles alteraciones; es normal.
                                </div>
                            </li>
                            <li>
                                <div>
                                    <strong>Los modos son rotaciones.</strong> Son la misma escala empezando en otra
                                    nota. Si tocas las notas de {fmt('C')} mayor empezando desde {fmt('A')}, obtienes{' '}
                                    {fmt('A')} menor: las mismas notas con otro centro (la menor natural es la mayor
                                    desde el grado 6).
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