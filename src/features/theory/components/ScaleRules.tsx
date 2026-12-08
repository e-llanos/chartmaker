'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import { formatNote, parseDegree, type NameStyle } from '@/domain/music/core';
import { buildScale, stepLabel, type BuiltScale } from '@/domain/music/theory/scales';
import NameStyleToggle from './NameStyleToggle';
import RootPicker from './RootPicker';
import ScalePicker from './ScalePicker';
import { ViewLink } from './TheoryNav';

const MAJOR_DEGREES = [1, 2, 3, 4, 5, 6, 7];
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;

interface ScaleArcsProps {
    scale: BuiltScale;
    fmt: (n: string) => string;
    label: string;
}

/** La escala como notas unidas por arcos; cada arco indica cuántos semitonos separan dos notas seguidas. */
function ScaleArcs({ scale, fmt, label }: ScaleArcsProps) {
    const cols = scale.notes.length + 1;
    return (
        <div className="th-arcs" role="group" aria-label={label} style={{ '--cols': cols } as CSSProperties}>
            <ol className="th-arcs-degrees" aria-hidden="true">
                {scale.def.formula.map((token, i) => (
                    <li key={i}>{token}</li>
                ))}
                <li>8</li>
            </ol>
            <ol className="th-arcs-notes">
                {scale.notes.map((n, i) => (
                    <li key={i}>{fmt(n.name)}</li>
                ))}
                <li>{fmt(scale.root)}</li>
            </ol>
            <ol className="th-arcs-gaps">
                {scale.steps.map((step, i) => (
                    <li key={i} data-step={step}>
                        <span className="th-arc-curve" aria-hidden="true" />
                        <strong>{step}</strong>
                        <small>{stepLabel(step)}</small>
                    </li>
                ))}
            </ol>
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
                    De los 12 sonidos de la octava, cada escala elige algunos. Cuáles elige lo decide un patrón de
                    distancias entre sus notas. La primera nota se llama <strong>tónica</strong> y le da el nombre:{' '}
                    {fmt('C')} mayor, {fmt('A')} menor… Cada nota de la escala ocupa un lugar numerado desde la tónica,
                    su <strong>grado</strong> (se explica en <ViewLink to="degrees" />).
                </p>
            </section>

            <section className="th-card th-intro">
                <h2>Una escala es un patrón de distancias</h2>
                <p className="th-lead">
                    Lo que define una escala es la distancia entre cada nota y la siguiente, y esa distancia se mide en
                    semitonos.
                </p>
                <ul className="th-bullets">
                    <li><strong>1 semitono</strong> es un <strong>semitono (S)</strong>: el paso más pequeño.</li>
                    <li><strong>2 semitonos</strong> son un <strong>tono (T)</strong>.</li>
                    <li><strong>3 semitonos</strong> son un tono y medio (<strong>T+S</strong>), que aparece en algunas escalas.</li>
                </ul>
                <p className="th-muted">
                    Contar semitonos incluye las notas alteradas que quedan en medio, como se vio en{' '}
                    <ViewLink to="notes-basics" />. Así es la escala mayor desde {fmt(root)}: cada arco une dos
                    notas seguidas y muestra cuántos semitonos las separan.
                </p>

                <ScaleArcs
                    scale={major}
                    fmt={fmt}
                    label={`Escala de ${fmt(root)} mayor: notas y semitonos entre ellas`}
                />

                <p className="th-callout">
                    El patrón de la escala mayor es siempre el mismo: <strong>2 2 1 2 2 2 1</strong> semitonos, que se
                    escribe <strong>T T S T T T S</strong>. Lo único que cambia entre una escala mayor y otra es la nota
                    desde la que empiezas.
                </p>
            </section>

            <section className="th-card th-intro">
                <h2>Cómo se construye, paso a paso</h2>
                <p className="th-muted">
                    Con la escala mayor desde {fmt(root)}. Cambia la tónica arriba para verla desde otra nota.
                </p>

                <ol className="th-rules">
                    <li>
                        <div>
                            <strong>Elige la tónica.</strong> Es la nota de partida. Aquí: {fmt(root)}.
                        </div>
                    </li>
                    <li>
                        <div>
                            <strong>Toma el patrón de distancias.</strong> Para la escala mayor:{' '}
                            {major.steps.join(', ')} semitonos.
                        </div>
                    </li>
                    <li>
                        <div>
                            <strong>Avanza nota por nota.</strong> Desde donde estás, sube la cantidad de semitonos
                            que marca el patrón. La nota a la que llegas es la siguiente de la escala.
                        </div>
                    </li>
                </ol>

                <div className="th-chords" aria-label="Cada nota sale de sumar los semitonos a la anterior">
                    {major.notes.map((n, i) => (
                        <span key={i} className="th-chord">
                            <strong>
                                {fmt(n.name)} → {fmt(major.notes[i + 1]?.name ?? major.root)}
                            </strong>
                            <small>+{major.steps[i]} semitonos</small>
                        </span>
                    ))}
                </div>

                <p className="th-muted">
                    <strong>Para comprobarlo:</strong> al terminar llegas otra vez a {fmt(root)}, una octava más
                    arriba. Los pasos suman {major.steps.join(' + ')} = {majorTotal} semitonos, justo una octava. Si no
                    suman 12, la escala quedó mal construida.
                </p>
            </section>

            <section className="th-card th-intro">
                <h2>Pasos y fórmula: dos formas de anotar la misma escala</h2>
                <p className="th-lead">
                    Las dos dicen lo mismo; cambia desde dónde miden cada nota.
                </p>
                <div className="th-cols">
                    <div className="th-mini">
                        <strong>Por pasos</strong>
                        <p className="th-muted">
                            Mide cada nota respecto a la <strong>anterior</strong>. Es la lista de distancias que
                            acabas de usar: mayor <strong>T T S T T T S</strong>, menor natural{' '}
                            <strong>T S T T S T T</strong>.
                        </p>
                    </div>
                    <div className="th-mini">
                        <strong>Por fórmula</strong>
                        <p className="th-muted">
                            Mide cada nota respecto a la <strong>tónica</strong> y la compara con la escala mayor. Cada
                            nota se anota con su grado: mayor <strong>1 2 3 4 5 6 7</strong>, menor natural{' '}
                            <strong>1 2 b3 4 5 b6 b7</strong>.
                        </p>
                    </div>
                </div>

                <h3>Cómo se lee la fórmula</h3>
                <p className="th-muted">
                    En la escala mayor, cada grado está a una distancia fija de la tónica, contada en semitonos:
                </p>
                <div className="th-notes" role="list" aria-label="Distancia de cada grado de la escala mayor a la tónica">
                    {major.notes.map((n, i) => (
                        <div key={i} role="listitem" className={`th-note${i === 0 ? ' root' : ''}`}>
                            <small>grado {n.degree}</small>
                            <strong>{n.semis}</strong>
                        </div>
                    ))}
                </div>
                <p className="th-muted">
                    La fórmula solo anota lo que cambia respecto a ese molde. Una <strong>b</strong> resta un
                    semitono a la distancia y un <strong>#</strong> la suma. Por eso la menor natural tiene{' '}
                    <strong>b3</strong> (3 semitonos en vez de 4), <strong>b6</strong> (8 en vez de 9) y{' '}
                    <strong>b7</strong> (10 en vez de 11).
                </p>
                <p className="th-callout">
                    Con la fórmula no importa desde qué nota empieces: <strong>1 2 b3 4 5 b6 b7</strong> sirve para
                    cualquier tónica.
                </p>
            </section>

            <section className="th-card th-intro">
                <h2>Prueba con otras escalas</h2>
                <p className="th-muted">
                    Elige una escala y mira cómo cambian las distancias y la fórmula respecto a la mayor.
                </p>
                <div className="th-controls">
                    <ScalePicker value={scaleId} onChange={setScaleId} />
                </div>
                <p className="th-muted">
                    Para ver cualquier escala sobre el piano o la guitarra, usa el <ViewLink to="scale-explorer" />.
                </p>

                <h3>{fmt(scale.root)} {scale.def.name.toLowerCase()}</h3>
                <ScaleArcs
                    scale={scale}
                    fmt={fmt}
                    label={`Escala de ${fmt(scale.root)} ${scale.def.name.toLowerCase()}: notas y semitonos entre ellas`}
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
            </section>

            <section className="th-card">
                <h2>De la mayor salen las demás</h2>
                <p className="th-muted">
                    Para construir otra escala se parte de la fórmula de la mayor, <strong>1 2 3 4 5 6 7</strong>, y se
                    cambia lo necesario: bajar el 3.º le da el color menor; subir el 4.º, el lidio. Cambiar la tónica
                    traslada la escala; cambiar el patrón crea otra distinta.
                </p>

                <details className="th-fold">
                    <summary>Para ir más a fondo</summary>
                    <div className="th-fold-body">
                        <ol className="th-rules">
                            <li>
                                <div>
                                    <strong>Una letra distinta por nota.</strong> Se usan las letras en orden (
                                    {LETTERS.map(fmt).join(' ')}). Por eso {fmt('G')} mayor lleva {fmt('F#')} y no{' '}
                                    {fmt('Gb')}: {fmt('Gb')} repetiría la letra {fmt('G')} y se saltaría la {fmt('F')}.{' '}
                                    {fmt('F#')} y {fmt('Gb')} suenan igual, pero se escriben distinto según la escala. A
                                    veces aparecen dobles alteraciones; es normal.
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