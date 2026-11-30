'use client';

import { useMemo, useState } from 'react';
import { formatNote, type NameStyle } from '@/domain/music/core';
import {
    DEGREE_FUNCTION_HELP,
    DEGREE_FUNCTION_LABEL,
    DEGREE_FUNCTION_TECH,
    DEGREE_GUIDE,
    type DegreeFunction,
    type DegreeInfo,
    type DegreeMode,
} from '@/domain/music/theory/degrees';
import { buildScale } from '@/domain/music/theory/scales';
import NameStyleToggle from './NameStyleToggle';
import RootPicker from './RootPicker';
import { ScaleIcon } from './TheoryIcons';
import ToggleGroup from './ToggleGroup';

const FUNCTIONS: readonly DegreeFunction[] = ['T', 'SD', 'D'];

/** Los tres nombres que se definen respecto a la tónica; los demás se definen a partir de ellos. */
const MAIN_NAMES = [1, 5, 4];
const OTHER_NAMES = [2, 3, 6, 7];

const pick = (degrees: number[]) => degrees.flatMap((n) => DEGREE_GUIDE.filter((d) => d.degree === n));

export default function DegreesGuide() {
    const [root, setRoot] = useState('C');
    const [style, setStyle] = useState<NameStyle>('symbol');
    const [mode, setMode] = useState<DegreeMode>('major');

    const scale = useMemo(() => buildScale(root, mode), [root, mode]);
    const third = scale?.notes[2];
    if (!scale || !third) return null;

    const fmt = (n: string) => formatNote(n, style);
    const minor = mode === 'natural-minor';
    const modeName = minor ? 'menor natural' : 'mayor';
    const nameOf = (d: DegreeInfo) => (minor ? d.minorName ?? d.name : d.name);
    const thirdQuality = third.degree.startsWith('b') ? 'menor' : 'mayor';

    return (
        <div className="th-panel">
            <div className="th-controls">
                <RootPicker label="Tónica" value={root} onChange={setRoot} style={style} />
                <ToggleGroup
                    label="Escala"
                    icon={<ScaleIcon />}
                    value={mode}
                    onChange={setMode}
                    options={[
                        { value: 'major', label: 'Mayor' },
                        { value: 'natural-minor', label: 'Menor natural' },
                    ]}
                />
                <NameStyleToggle value={style} onChange={setStyle} />
            </div>

            <section className="th-card th-intro">
                <h2>Los grados de la escala</h2>
                <p className="th-lead">
                    Una escala es una serie de notas ordenadas. El grado es el lugar que ocupa cada nota en esa serie,
                    numerado desde la primera.
                </p>
                <p className="th-muted">
                    La primera nota se llama <strong>tónica</strong>: es el grado 1, la nota «casa» desde la que parte la
                    escala y la que le da su nombre. La escala de {fmt(scale.root)} {modeName} tiene siete notas, así
                    que sus grados van del 1 al 7. Cómo se arma una escala se explica en «Cómo se construyen».
                </p>

                <div className="th-chain" role="group" aria-label={`Grados de ${fmt(scale.root)} ${modeName}`}>
                    {scale.notes.map((n, i) => (
                        <div key={i} className={`th-note${i === 0 ? ' root' : ''}`}>
                            <small>{n.degree}</small>
                            <strong>{fmt(n.name)}</strong>
                        </div>
                    ))}
                </div>

                <h3>Un grado es un intervalo</h3>
                <p className="th-muted">
                    El número del grado es el mismo número de los intervalos, medido desde la tónica. El grado 3 de{' '}
                    {fmt(scale.root)} {modeName} es {fmt(third.name)}, porque {fmt(third.name)} está a una 3.ª{' '}
                    {thirdQuality} de {fmt(scale.root)}.
                    {minor
                        ? ' Como esa 3.ª es un semitono más chica que la de la escala mayor, el grado se escribe con una b: b3.'
                        : ' Si estuviera un semitono más abajo, se escribiría con una b: b3.'}
                </p>

                <h3>Para qué sirven: cada grado se siente distinto</h3>
                <p className="th-muted">
                    Prueba esto: canta la escala hacia arriba y detente justo antes de la última nota, en el grado 7.
                    Se siente que falta algo. Cuando llegas al 1, la música descansa. Cada grado produce una sensación
                    así, y se agrupan en tres.
                </p>
                <ul className="th-legend" aria-label="Cómo se sienten los grados">
                    {FUNCTIONS.map((f) => (
                        <li key={f}>
                            <span className={`th-chip fn-${f}`}>{DEGREE_FUNCTION_LABEL[f]}</span>
                            <span>
                                {DEGREE_FUNCTION_HELP[f]}{' '}
                                <span className="th-dim">(En teoría: {DEGREE_FUNCTION_TECH[f]}.)</span>
                            </span>
                        </li>
                    ))}
                </ul>

                <h3>Los grados de {fmt(scale.root)} {modeName}</h3>
                <div className="th-table-wrap">
                    <table className="th-table">
                        <thead>
                            <tr><th>Grado</th><th>Nombre</th><th>Se siente como</th><th>Nota</th><th>Qué hace</th></tr>
                        </thead>
                        <tbody>
                            {DEGREE_GUIDE.map((d, i) => {
                                const n = scale.notes[i];
                                return (
                                    <tr key={d.degree}>
                                        <td>
                                            <strong>{n?.degree ?? d.degree}</strong>{' '}
                                            <span className="th-dim">({d.roman})</span>
                                        </td>
                                        <td><strong>{nameOf(d)}</strong></td>
                                        <td><span className={`th-chip fn-${d.fn}`}>{DEGREE_FUNCTION_LABEL[d.fn]}</span></td>
                                        <td><strong>{n ? fmt(n.name) : ''}</strong></td>
                                        <td className="th-dim">{d.text[mode].summary}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                <p className="th-muted">
                    Entre paréntesis, el número romano de cada grado: otra forma de escribirlos, que se usa con los
                    acordes (más abajo).
                </p>

                <details className="th-fold">
                    <summary>Ver más detalle de cada grado</summary>
                    <div className="th-fold-body">
                        <ul className="th-bullets">
                            {DEGREE_GUIDE.filter((d) => d.text[mode].detail).map((d) => (
                                <li key={d.degree}><strong>{d.roman} · {nameOf(d)}.</strong> {d.text[mode].detail}</li>
                            ))}
                        </ul>
                    </div>
                </details>
            </section>

            <section className="th-card th-intro">
                <h2>De dónde salen los nombres</h2>
                <p className="th-muted">
                    Cada grado tiene un nombre. Los tres principales se definen respecto a la tónica; los demás, respecto
                    a esos tres.
                </p>

                <h3>Los tres principales</h3>
                <ul className="th-bullets">
                    {pick(MAIN_NAMES).map((d) => (
                        <li key={d.degree}><strong>{d.degree} · {d.name}.</strong> {d.origin}</li>
                    ))}
                </ul>

                <h3>Los demás</h3>
                <ul className="th-bullets">
                    {pick(OTHER_NAMES).map((d) => (
                        <li key={d.degree}>
                            <strong>{d.degree} · {d.minorName ? `${d.name} / ${d.minorName}` : d.name}.</strong> {d.origin}
                        </li>
                    ))}
                </ul>
            </section>

            <section className="th-card">
                <h3>Para ir más a fondo</h3>
                <div className="th-folds">
                    <details className="th-fold">
                        <summary>Grados con b o #: b3, #4, b7…</summary>
                        <div className="th-fold-body">
                            <p className="th-muted">
                                Es el grado de la escala mayor, subido (<strong>#</strong>) o bajado (<strong>b</strong>)
                                un semitono. Es la misma idea que la cualidad de los intervalos: la <strong>b3</strong> es
                                una 3.ª menor y la <strong>3</strong> es una 3.ª mayor. Así se escribe la fórmula de
                                cualquier escala o acorde sin depender de la tónica.
                            </p>
                            <p className="th-muted">
                                La fórmula de esta escala es <strong>{scale.def.formula.join(' ')}</strong>:{' '}
                                {minor
                                    ? 'respecto a la mayor lleva bajados los grados 3, 6 y 7.'
                                    : 'es la referencia con la que se comparan todas las demás, así que ninguno de sus grados lleva b ni #.'}
                            </p>
                        </div>
                    </details>

                    <details className="th-fold">
                        <summary>¿Qué grados definen la tonalidad?</summary>
                        <div className="th-fold-body">
                            <ul className="th-bullets">
                                <li>
                                    <strong>I, IV y V: los pilares.</strong> Marcan la tonalidad: el reposo, el apoyo y
                                    la tensión que vuelve a casa. Son los que más se repiten en las canciones.
                                </li>
                                <li>
                                    <strong>III y VI: dan el color.</strong> Son dos de los tres grados que cambian
                                    entre la escala mayor y la menor (el tercero es el VII).
                                </li>
                                <li>
                                    <strong>II y VII: conectan.</strong> El II lleva hacia el grado 5 y el VII empuja
                                    hacia la tónica.
                                </li>
                            </ul>
                        </div>
                    </details>

                    <details className="th-fold">
                        <summary>Grados y acordes</summary>
                        <div className="th-fold-body">
                            <p className="th-muted">
                                Sobre cada grado se puede armar un acorde. Se nombran con números romanos:{' '}
                                <strong>mayúscula</strong> para los mayores (I, IV, V), <strong>minúscula</strong> para
                                los menores (ii, iii, vi) y un círculo para el disminuido (<strong>vii°</strong>).
                            </p>
                            <p className="th-muted">
                                Como no dependen de la tónica, la progresión I–V–vi–IV sirve en cualquier tonalidad.
                            </p>
                        </div>
                    </details>
                </div>
            </section>
        </div>
    );
}