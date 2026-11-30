'use client';

import { useMemo, useState } from 'react';
import { formatNote, type NameStyle } from '@/domain/music/core';
import {
    DEGREE_FUNCTION_HELP,
    DEGREE_FUNCTION_LABEL,
    DEGREE_GUIDE,
    type DegreeFunction,
    type DegreeInfo,
} from '@/domain/music/theory/degrees';
import { buildScale } from '@/domain/music/theory/scales';
import NameStyleToggle from './NameStyleToggle';
import RootPicker from './RootPicker';
import { ScaleIcon } from './TheoryIcons';
import ToggleGroup from './ToggleGroup';

type Mode = 'major' | 'natural-minor';

const FUNCTIONS: readonly DegreeFunction[] = ['T', 'SD', 'D'];

export default function DegreesGuide() {
    const [root, setRoot] = useState('C');
    const [style, setStyle] = useState<NameStyle>('symbol');
    const [mode, setMode] = useState<Mode>('major');

    const scale = useMemo(() => buildScale(root, mode), [root, mode]);
    if (!scale) return null;

    const fmt = (n: string) => formatNote(n, style);
    const minor = mode === 'natural-minor';
    const nameOf = (d: DegreeInfo) => (minor ? d.minorName ?? d.name : d.name);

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

            <section className="th-card">
                <h2>Los grados de la escala</h2>
                <p className="th-lead">
                    Un grado es el número de una nota dentro de la escala, contando desde la tónica.
                </p>
                <p className="th-muted">
                    Se numera del 1 al 7 (o con números romanos, de I a VII). Cada grado tiene un nombre y cumple un
                    papel: unos dan reposo, otros preparan el movimiento y otros crean tensión.
                </p>

                <ul className="th-legend" aria-label="Funciones de los grados">
                    {FUNCTIONS.map((f) => (
                        <li key={f}>
                            <span className={`th-chip fn-${f}`}>{DEGREE_FUNCTION_LABEL[f]}</span>
                            <span>{DEGREE_FUNCTION_HELP[f]}</span>
                        </li>
                    ))}
                </ul>

                <div className="th-table-wrap">
                    <table className="th-table">
                        <thead>
                            <tr><th>Grado</th><th>Nombre</th><th>Función</th><th>Nota</th><th>Qué hace</th></tr>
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
                                        <td className="th-dim">{d.summary}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <details className="th-fold">
                    <summary>Ver más detalle de cada grado</summary>
                    <div className="th-fold-body">
                        <ul className="th-bullets">
                            {DEGREE_GUIDE.filter((d) => d.detail).map((d) => (
                                <li key={d.degree}><strong>{d.roman} · {nameOf(d)}.</strong> {d.detail}</li>
                            ))}
                        </ul>
                    </div>
                </details>
            </section>

            <section className="th-card">
                <h3>Para ir más a fondo</h3>
                <div className="th-folds">
                    <details className="th-fold">
                        <summary>¿Qué grados definen la tonalidad?</summary>
                        <div className="th-fold-body">
                            <ul className="th-bullets">
                                <li>
                                    <strong>I, IV y V: los pilares.</strong> Marcan la tonalidad: el reposo, el apoyo y
                                    la tensión que vuelve a casa. Son los que más se repiten en las canciones.
                                </li>
                                <li>
                                    <strong>III y VI: dicen si suena mayor o menor.</strong> Cambian entre la escala
                                    mayor y la menor.
                                </li>
                                <li>
                                    <strong>II y VII: conectan.</strong> El II lleva hacia la dominante y el VII empuja
                                    a la tónica.
                                </li>
                            </ul>
                        </div>
                    </details>

                    <details className="th-fold">
                        <summary>Grados con b o #: b3, #4, b7…</summary>
                        <div className="th-fold-body">
                            <p className="th-muted">
                                Es el grado de la escala mayor, subido (<strong>#</strong>) o bajado (<strong>b</strong>)
                                un semitono. Por ejemplo, la <strong>b3</strong> es la 3.ª de la mayor bajada un
                                semitono. Así se escribe la fórmula de cualquier escala o acorde sin depender de la
                                tónica.
                            </p>
                            <p className="th-muted">
                                Esta escala tiene la fórmula <strong>{scale.def.formula.join(' ')}</strong>:{' '}
                                {minor
                                    ? 'respecto a la mayor lleva bajados los grados 3, 6 y 7.'
                                    : 'es la referencia con la que se comparan todas las demás.'}
                            </p>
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