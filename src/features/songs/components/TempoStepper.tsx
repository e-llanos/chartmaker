'use client';

import { useState } from 'react';
import { LuMinus, LuPlus } from 'react-icons/lu';

interface TempoStepperProps {
    value: number;
    min: number;
    max: number;
    onChange: (value: number) => void;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Tempo con − y + a los lados; el valor del centro también se puede escribir. */
export default function TempoStepper({ value, min, max, onChange }: TempoStepperProps) {
    // Mientras se escribe se guarda el texto; al salir del campo se ajusta al rango
    const [draft, setDraft] = useState<string | null>(null);
    const base = value > 0 ? value : min;

    function commit() {
        if (draft === null) return;
        const n = Number(draft);
        if (draft.trim() !== '' && Number.isFinite(n)) onChange(clamp(Math.round(n), min, max));
        setDraft(null);
    }

    return (
        <div className="tempo-stepper" role="group" aria-label="Tempo (BPM)">
            <button type="button" aria-label="Bajar tempo" disabled={value > 0 && value <= min}
                onClick={() => onChange(clamp(base - 1, min, max))}>
                <LuMinus size={16} aria-hidden="true" />
            </button>
            <input
                className="tool-input tempo-input"
                type="text"
                inputMode="numeric"
                aria-label="Tempo en BPM"
                value={draft ?? (value > 0 ? String(value) : '')}
                onChange={(e) => setDraft(e.target.value.replace(/\D/g, '').slice(0, 3))}
                onBlur={commit}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        commit();
                    }
                }}
            />
            <button type="button" aria-label="Subir tempo" disabled={value >= max}
                onClick={() => onChange(clamp(base + 1, min, max))}>
                <LuPlus size={16} aria-hidden="true" />
            </button>
        </div>
    );
}