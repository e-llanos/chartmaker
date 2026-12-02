'use client';

import { useState } from 'react';
import { defaultTuningId, getTuning, type Instrument } from '@/domain/music/instruments';

/** Instrumento elegido (piano, guitarra o bajo) y su afinación. */
export function useInstrument(initial: Instrument = 'piano') {
    const [instrument, setInstrumentState] = useState<Instrument>(initial);
    const [tuningId, setTuningId] = useState<string>(defaultTuningId(initial));

    function setInstrument(next: Instrument) {
        setInstrumentState(next);
        // Cada instrumento tiene sus afinaciones: al cambiar de uno a otro se vuelve a la estándar del nuevo
        if (next !== 'piano') {
            setTuningId((prev) => (getTuning(prev).instrument === next ? prev : defaultTuningId(next)));
        }
    }

    return { instrument, setInstrument, tuningId, setTuningId, tuning: getTuning(tuningId) };
}

export type InstrumentState = ReturnType<typeof useInstrument>;