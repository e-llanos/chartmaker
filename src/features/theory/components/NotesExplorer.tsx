'use client';

import { useMemo, useState } from 'react';
import { buildChord } from '@/domain/music/theory/chords';
import { midiOctave } from '@/domain/music/instruments';
import { formatChordSymbol, formatNote, type NameStyle, pitchName } from '@/domain/music/core';
import { buildScale } from '@/domain/music/theory/scales';
import { overAltered, simplerChord, simplerScale } from '@/domain/music/theory/spelling';
import { SparklesIcon } from '@/shared/ui/Icons';
import InstrumentControls from './InstrumentControls';
import InstrumentView from './InstrumentView';
import NameStyleToggle from './NameStyleToggle';
import { useInstrument } from './useInstrument';
import { BanIcon, ChordIcon, EyeIcon, EyeOffIcon, GuitarIcon, LayersIcon, PianoIcon, ScaleIcon } from './TheoryIcons';
import ToggleGroup from './ToggleGroup';
import RootPicker from './RootPicker';
import SpellingNotice from './SpellingNotice';
import OptionPicker from './OptionPicker';
import { ViewLink } from './TheoryNav';
import { CHORD_PICKER_GROUPS, SCALE_PICKER_GROUPS } from './pickerGroups';

type Highlight = 'all' | 'scale' | 'chord';

const FRET_OPTIONS = [12, 15, 19, 24];
const OCTAVE_OPTIONS = [2, 3, 4];

/** Todas las notas del piano y del mástil, con la opción de resaltar encima una escala o un acorde. */
export default function NotesExplorer() {
    const instrument = useInstrument('guitar');
    const [style, setStyle] = useState<NameStyle>('symbol');
    const [highlight, setHighlight] = useState<Highlight>('all');
    const [root, setRoot] = useState<string>('C');
    const [scaleId, setScaleId] = useState<string>('major');
    const [qualityId, setQualityId] = useState<string>('maj');
    const [showOctave, setShowOctave] = useState<boolean>(true);
    const [frets, setFrets] = useState<number>(15);
    const [octaves, setOctaves] = useState<number>(3);

    const scale = useMemo(() => buildScale(root, scaleId), [root, scaleId]);
    const chord = useMemo(() => buildChord(root, qualityId), [root, qualityId]);
    const notes = highlight === 'scale' ? scale?.notes ?? null : highlight === 'chord' ? chord?.notes ?? null : null;

    const simpler = useMemo(
        () => (highlight === 'scale' && scale ? simplerScale(scale) : highlight === 'chord' && chord ? simplerChord(chord) : null),
        [highlight, scale, chord],
    );

    const fmt = (n: string) => formatNote(n, style);
    const fretted = instrument.instrument !== 'piano';
    const title =
        highlight === 'scale' && scale ? `${fmt(root)} ${scale.def.name.toLowerCase()}`
            : highlight === 'chord' && chord ? `Acorde ${formatNote(chord.symbol.slice(0, root.length), style)}${chord.symbol.slice(root.length)}`
                : fretted ? 'Todas las notas del mástil' : 'Todas las notas del teclado';

    return (
        <div className="th-panel">
            <div className="th-controls">
                <InstrumentControls state={instrument} />
                <NameStyleToggle value={style} onChange={setStyle} />
                <ToggleGroup
                    label="Octava"
                    icon={<LayersIcon />}
                    value={showOctave ? 'on' : 'off'}
                    onChange={(v) => setShowOctave(v === 'on')}
                    options={[
                        { value: 'on', label: 'Sí', icon: <EyeIcon /> },
                        { value: 'off', label: 'No', icon: <EyeOffIcon /> },
                    ]}
                />
                {fretted ? (
                    <ToggleGroup
                        label="Trastes"
                        icon={<GuitarIcon />}
                        value={String(frets)}
                        onChange={(v) => setFrets(Number(v))}
                        options={FRET_OPTIONS.map((n) => ({ value: String(n), label: String(n) }))}
                    />
                ) : (
                    <ToggleGroup
                        label="Octavas"
                        icon={<PianoIcon />}
                        value={String(octaves)}
                        onChange={(v) => setOctaves(Number(v))}
                        options={OCTAVE_OPTIONS.map((n) => ({ value: String(n), label: String(n) }))}
                    />
                )}
            </div>

            <p className="th-muted">
                Para entender qué estás viendo: <ViewLink to="notes-basics" />.
            </p>

            <div className="th-controls">
                <ToggleGroup
                    label="Resaltar"
                    icon={<SparklesIcon />}
                    value={highlight}
                    onChange={setHighlight}
                    options={[
                        { value: 'all', label: 'Nada', icon: <BanIcon /> },
                        { value: 'scale', label: 'Escala', icon: <ScaleIcon /> },
                        { value: 'chord', label: 'Acorde', icon: <ChordIcon /> },
                    ]}
                />
                {highlight !== 'all' && (
                    <RootPicker label="Tónica" value={root} onChange={setRoot} style={style} />
                )}
                {highlight === 'scale' && (
                    <OptionPicker
                        label="Escala"
                        value={scaleId}
                        onChange={setScaleId}
                        groups={SCALE_PICKER_GROUPS}
                        searchable
                    />
                )}
                {highlight === 'chord' && (
                    <OptionPicker
                        label="Tipo de acorde"
                        value={qualityId}
                        onChange={setQualityId}
                        groups={CHORD_PICKER_GROUPS}
                        searchable
                    />
                )}
            </div>

            {simpler && notes && (
                <SpellingNotice actionLabel={`Ver desde ${fmt(simpler.root)}`} onAction={() => setRoot(simpler.root)}>
                    Lo resaltado lleva dobles o triples alteraciones ({overAltered(notes.map((n) => n.name)).map(fmt).join(', ')}).
                    Es correcto en teoría, pero en la práctica se escribe desde su equivalente enarmónico:{' '}
                    <strong>
                        {highlight === 'scale' && scale
                            ? `${fmt(simpler.root)} ${scale.def.name.toLowerCase()}`
                            : formatChordSymbol(simpler.root + (chord?.quality.symbol ?? ''), style)}
                    </strong>.
                </SpellingNotice>
            )}

            <section className="th-card">
                <h2>{title}</h2>
                {notes && (
                    <div className="th-notes">
                        {notes.map((n, i) => (
                            <div key={i} className={`th-note${i === 0 ? ' root' : ''}`}>
                                <small>{n.degree}</small>
                                <strong>{fmt(n.name)}</strong>
                            </div>
                        ))}
                    </div>
                )}
                <InstrumentView
                    notes={notes}
                    style={style}
                    instrument={instrument.instrument}
                    tuning={instrument.tuning}
                    showOctave={showOctave}
                    frets={frets}
                    octaves={octaves}
                    allNames
                />
            </section>

            {fretted && (
                <section className="th-card">
                    <h3>Afinación</h3>
                    <p className="th-muted">De la cuerda más grave a la más aguda ({instrument.tuning.label}):</p>
                    <div className="th-notes">
                        {instrument.tuning.strings.map((midi, i) => (
                            <div key={i} className="th-note">
                                <small>Cuerda {instrument.tuning.strings.length - i}</small>
                                <strong>{fmt(pitchName(midi % 12, Boolean(instrument.tuning.flats)))}{midiOctave(midi)}</strong>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <section className="th-card">
                <h3>Cómo leer los nombres</h3>
                <p className="th-muted">
                    La letra es la nota y el número, la octava: C4 es el do central del piano. Cada nota se repite en varias
                    cuerdas y trastes de la guitarra, con la misma altura en las octavas que indica el número. Las notas con
                    sostenido (#) y su equivalente con bemol (b) suenan igual: Db es lo mismo que C#.
                </p>
            </section>
        </div>
    );
}