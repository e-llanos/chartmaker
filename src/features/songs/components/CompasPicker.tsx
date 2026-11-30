'use client';

import { useRef } from 'react';
import { COMPAS_OPTIONS } from '@/domain/song/constants';

interface CompasPickerProps {
    value: string;
    onChange: (value: string) => void;
}

/**
 * Botón con el compás actual que abre un panel con las opciones.
 */
export default function CompasPicker({ value, onChange }: CompasPickerProps) {
    const triggerRef = useRef<HTMLButtonElement>(null);
    const dialogRef = useRef<HTMLDialogElement>(null);

    // Un compás guardado que no esté en la lista (p. ej. 7/8) sigue apareciendo
    const options: readonly string[] = (COMPAS_OPTIONS as readonly string[]).includes(value)
        ? COMPAS_OPTIONS
        : [value, ...COMPAS_OPTIONS];

    function open() {
        const dialog = dialogRef.current;
        const trigger = triggerRef.current;
        if (!dialog || !trigger) return;
        if (window.matchMedia('(min-width: 721px)').matches) {
            // Escritorio: panel pegado debajo del botón, alineado a su derecha.
            const r = trigger.getBoundingClientRect();
            dialog.style.top = `${r.bottom + 6}px`;
            dialog.style.right = `${Math.max(12, window.innerWidth - r.right)}px`;
        } else {
            // Móvil: hoja inferior, la coloca el CSS.
            dialog.style.top = '';
            dialog.style.right = '';
        }
        dialog.showModal();
    }

    function pick(next: string) {
        onChange(next);
        dialogRef.current?.close();
    }

    return (
        <>
            <button
                ref={triggerRef}
                type="button"
                className="pick-trigger"
                aria-haspopup="dialog"
                aria-label={`Compás: ${value}`}
                title="Compás"
                onClick={open}
            >
                <span>{value}</span>
            </button>

            <dialog
                ref={dialogRef}
                className="key-dialog"
                aria-label="Elegir compás"
                onClick={(e) => {
                    if (e.target === e.currentTarget) e.currentTarget.close();
                }}
            >
                <div className="key-panel">
                    <div className="key-panel-head">
                        <strong className="pick-title">Compás</strong>
                        <button type="button" className="key-done" onClick={() => dialogRef.current?.close()}>
                            Listo
                        </button>
                    </div>
                    <div className="pick-grid" role="group" aria-label="Compás">
                        {options.map((option) => (
                            <button
                                key={option}
                                type="button"
                                className="key-btn"
                                aria-pressed={option === value}
                                onClick={() => pick(option)}
                            >
                                {option}
                            </button>
                        ))}
                    </div>
                </div>
            </dialog>
        </>
    );
}