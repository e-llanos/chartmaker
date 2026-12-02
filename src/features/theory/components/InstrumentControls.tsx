'use client';

import type { Instrument } from '@/domain/music/instruments';
import { BassIcon, GuitarIcon, PianoIcon, SlidersIcon } from './TheoryIcons';
import OptionPicker from './OptionPicker';
import { BASS_TUNING_GROUPS, GUITAR_TUNING_GROUPS } from './pickerGroups';
import ToggleGroup from './ToggleGroup';
import type { InstrumentState } from './useInstrument';

interface InstrumentControlsProps {
    state: InstrumentState;
}

/** Botones con icono (teclado, guitarra y bajo) y, en los de cuerdas, la afinación. */
export default function InstrumentControls({ state }: InstrumentControlsProps) {
    return (
        <>
            <ToggleGroup<Instrument>
                label="Instrumento"
                iconOnly
                value={state.instrument}
                onChange={state.setInstrument}
                options={[
                    { value: 'piano', label: 'Piano', icon: <PianoIcon /> },
                    { value: 'guitar', label: 'Guitarra', icon: <GuitarIcon /> },
                    { value: 'bass', label: 'Bajo', icon: <BassIcon /> },
                ]}
            />
            {state.instrument !== 'piano' && (
                <OptionPicker
                    label="Afinación"
                    icon={<SlidersIcon />}
                    value={state.tuningId}
                    onChange={state.setTuningId}
                    groups={state.instrument === 'bass' ? BASS_TUNING_GROUPS : GUITAR_TUNING_GROUPS}
                />
            )}
        </>
    );
}