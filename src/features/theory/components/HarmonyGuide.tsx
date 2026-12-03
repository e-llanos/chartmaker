'use client';

import { useMemo, useState } from 'react';
import { diatonicChords, FUNCTION_LABELS, type HarmonicFunction } from '@/domain/music/theory/chords';
import {
    CADENCES, circleRoles, PROGRESSIONS, resolveProgression, type Progression,
} from '@/domain/music/theory/harmony';
import { DEGREE_FUNCTION_HELP, DEGREE_FUNCTION_LABEL } from '@/domain/music/theory/degrees';
import {
    accidentalsOf, enharmonicKeys, formatChordSymbol, formatNote, isPracticalKey, keyAccidentals, keySignatureNotes,
    relativeKey, type Key, type NameStyle,
} from '@/domain/music/core';
import { overAltered } from '@/domain/music/theory/spelling';
import { buildScale } from '@/domain/music/theory/scales';
import CircleOfFifths from './CircleOfFifths';
import DiatonicTable from './DiatonicTable';
import NameStyleToggle from './NameStyleToggle';
import { MoonIcon, SunIcon } from './TheoryIcons';
import ToggleGroup from './ToggleGroup';
import RootPicker from './RootPicker';
import SpellingNotice from './SpellingNotice';
import { ViewLink } from './TheoryNav';

const FUNCTIONS: HarmonicFunction[] = ['T', 'SD', 'D'];

interface ChordChipsProps {
    root: string;
    progression: Progression;
    style: NameStyle;
}

function ChordChips({ root, progression, style }: ChordChipsProps) {
    return (
        <div className="th-chords">
            {resolveProgression(root, progression).map((c, i) => (
                <span key={i} className="th-chord">
                    <strong>{formatChordSymbol(c.symbol, style)}</strong>
                    <small>{c.roman}</small>
                </span>
            ))}
        </div>
    );
}

export default function HarmonyGuide() {
    const [root, setRoot] = useState<string>('C');
    const [minor, setMinor] = useState<boolean>(false);
    const [style, setStyle] = useState<NameStyle>('symbol');

    const scale = useMemo(() => buildScale(root, minor ? 'natural-minor' : 'major'), [root, minor]);
    const chords = useMemo(() => (scale ? diatonicChords(scale) : null), [scale]);
    const roles = useMemo(() => circleRoles(root, minor), [root, minor]);

    if (!scale || !chords) return null;

    const fmt = (n: string) => formatNote(n, style);
    const progressions = PROGRESSIONS.filter((p) => (p.mode === 'minor') === minor);
    const cadences = CADENCES.filter((p) => (p.mode === 'minor') === minor);

    // Armadura y relativa de la tonalidad elegida (si lleva más de 7 alteraciones, es teórica)
    const current: Key = { tonic: root, mode: minor ? 'minor' : 'major' };
    const accidentals = keyAccidentals(current) ?? 0;
    const practical = isPracticalKey(current);
    const signature = accidentals === 0 ? 'Sin alteraciones' : `${Math.abs(accidentals)} ${accidentals > 0 ? '♯' : '♭'}`;
    const scaleNames = scale.notes.map((n) => n.name);
    const altered = practical ? keySignatureNotes(accidentals) : scaleNames.filter((n) => accidentalsOf(n) !== 0);
    const relativeTonic = relativeKey(current)?.tonic ?? '';
    const equivalent = practical ? null : (enharmonicKeys(current).find(isPracticalKey) ?? null);
    const modeName = minor ? 'menor' : 'mayor';

    return (
        <div className="th-panel">
            <div className="th-controls">
                <RootPicker label="Tonalidad" value={root} onChange={setRoot} style={style} />
                <ToggleGroup
                    label="Modo"
                    icon={<SunIcon />}
                    value={minor ? 'minor' : 'major'}
                    onChange={(v) => setMinor(v === 'minor')}
                    options={[
                        { value: 'major', label: 'Mayor', icon: <SunIcon /> },
                        { value: 'minor', label: 'Menor', icon: <MoonIcon /> },
                    ]}
                />
                <NameStyleToggle value={style} onChange={setStyle} />
            </div>

            {equivalent && (
                <SpellingNotice actionLabel={`Ver ${fmt(equivalent.tonic)} ${modeName}`} onAction={() => setRoot(equivalent.tonic)}>
                    <strong>{fmt(root)} {modeName}</strong> tiene {Math.abs(accidentals)} alteraciones en la armadura y usa dobles
                    alteraciones ({overAltered(scaleNames).map(fmt).join(', ')}): es una tonalidad teórica. En la práctica se usa su
                    equivalente enarmónico, <strong>{fmt(equivalent.tonic)} {modeName}</strong>.
                </SpellingNotice>
            )}

            <section className="th-card th-intro">
                <h2>Qué es una tonalidad</h2>
                <p className="th-lead">
                    Una tonalidad es una escala más su nota «casa»: la tónica. {fmt(root)} {modeName} usa las notas de
                    la escala de {fmt(root)} {modeName} y gira alrededor de {fmt(root)}.
                </p>
                <p className="th-muted">
                    Sobre cada nota de la escala se arma un acorde, y esos siete acordes son los de la tonalidad. La{' '}
                    <strong>armadura</strong> son los ♯ o ♭ que van fijos al inicio de la partitura e indican en qué
                    tonalidad estás. Cada tonalidad mayor tiene una <strong>relativa menor</strong> con las mismas
                    notas, por ejemplo {fmt('C')} mayor y {fmt('A')} menor.
                    La escala se explica en <ViewLink to="scale-rules" />.
                </p>
            </section>

            <section className="th-card">
                <h3>Círculo de quintas</h3>
                <div className="th-circle-layout">
                    <CircleOfFifths
                        root={root}
                        minor={minor}
                        style={style}
                        onSelect={(r, m) => { setRoot(r); setMinor(m); }}
                    />
                    <div className="th-circle-info">
                        <h2>{fmt(root)} {minor ? 'menor' : 'mayor'}</h2>
                        <dl className="th-facts">
                            <div>
                                <dt>Armadura</dt>
                                <dd>{signature}{!practical && <span className="th-tag">teórica</span>}</dd>
                            </div>
                            <div>
                                <dt>Notas alteradas</dt>
                                <dd>{altered.length ? altered.map(fmt).join(' ') : 'Ninguna'}</dd>
                            </div>
                            <div>
                                <dt>{minor ? 'Relativa mayor' : 'Relativa menor'}</dt>
                                <dd>{minor ? `${fmt(relativeTonic)} mayor` : formatChordSymbol(`${relativeTonic}m`, style)}</dd>
                            </div>
                        </dl>
                        <p className="th-muted">
                            Toca una tonalidad para cambiarla. Los acordes de la tonalidad se colorean según su función;
                            los vecinos de la tónica en el círculo son los que más se usan con ella.
                        </p>
                        <div className="th-chords">
                            {[...roles]
                                .sort((a, b) => FUNCTIONS.indexOf(a.fn) - FUNCTIONS.indexOf(b.fn))
                                .map((r) => (
                                    <span key={`${r.ring}-${r.index}`} className={`th-chord fn-${r.fn}`}>
                                        <strong>{formatChordSymbol(r.symbol, style)}</strong>
                                        <small>{r.roman}</small>
                                    </span>
                                ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="th-card">
                <h2>Acordes de {fmt(root)} {modeName}</h2>
                <p className="th-muted">
                    El número romano dice sobre qué grado se arma el acorde: <strong>mayúscula</strong> para los
                    mayores (I, IV, V), <strong>minúscula</strong> para los menores (ii, iii, vi) y un círculo para el
                    disminuido (vii°). Como no dependen de la tónica, I–V–vi–IV sirve en cualquier tonalidad.
                </p>
                <DiatonicTable chords={chords} style={style} />
            </section>

            <section className="th-card">
                <h3>Funciones armónicas</h3>
                <p className="th-muted">
                    Son los tres papeles que ya viste en <ViewLink to="degrees" />: reposo, movimiento y tensión.
                    Su nombre técnico es tónica, subdominante y dominante. La música suele moverse entre ellos.
                </p>
                <div className="th-grid">
                    {FUNCTIONS.map((fn) => (
                        <div key={fn} className="th-mini">
                            <span className={`th-chip fn-${fn}`}>
                                {FUNCTION_LABELS[fn]} · {DEGREE_FUNCTION_LABEL[fn].toLowerCase()}
                            </span>
                            <p className="th-muted">{DEGREE_FUNCTION_HELP[fn]}</p>
                            <div className="th-chords">
                                {chords.filter((c) => c.fn === fn && c.triad).map((c) => (
                                    <span key={c.degree} className="th-chord">
                                        <strong>{formatChordSymbol(c.triad?.symbol ?? '', style)}</strong>
                                        <small>{c.triad?.roman}</small>
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="th-card">
                <h3>Progresiones comunes en {fmt(root)} {modeName}</h3>
                <p className="th-muted">Una progresión es una secuencia de acordes de la tonalidad.</p>
                <div className="th-grid">
                    {progressions.map((p) => (
                        <div key={p.id} className="th-mini">
                            <strong>{p.name}</strong>
                            <ChordChips root={root} progression={p} style={style} />
                            <p className="th-muted">{p.note}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="th-card">
                <h3>Cadencias en {fmt(root)} {modeName}</h3>
                <p className="th-muted">Una cadencia es la forma de cerrar una frase musical.</p>
                <div className="th-grid">
                    {cadences.map((p) => (
                        <div key={p.id} className="th-mini">
                            <strong>{p.name}</strong>
                            <ChordChips root={root} progression={p} style={style} />
                            <p className="th-muted">{p.note}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}