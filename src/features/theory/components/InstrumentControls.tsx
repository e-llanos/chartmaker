'use client';

import type { Instrument } from '@/domain/music/instruments';
import { GuitarIcon, PianoIcon, SlidersIcon } from './TheoryIcons';
import OptionPicker from './OptionPicker';
import { TUNING_PICKER_GROUPS } from './pickerGroups';
import ToggleGroup from './ToggleGroup';
import type { InstrumentState } from './useInstrument';

interface InstrumentControlsProps {
    state: InstrumentState;
}

/** Dos botones con icono (teclado y guitarra) y, en guitarra, la afinación. */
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
                ]}
            />
            {state.instrument === 'guitar' && (
                <OptionPicker
                    label="Afinación"
                    icon={<SlidersIcon />}
                    value={state.tuningId}
                    onChange={state.setTuningId}
                    groups={TUNING_PICKER_GROUPS}
                />
            )}
        </>
    );
}