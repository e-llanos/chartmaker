'use client';

import { useMemo, useRef, useState } from 'react';
import { getScale, SCALE_GROUPS, SCALES } from '@/domain/music/theory/scales';
import { ScaleIcon } from './TheoryIcons';

interface ScalePickerProps {
    value: string;
    onChange: (scaleId: string) => void;
    label?: string;
}

/** Sin tildes y en minúsculas: «frigia» encuentra «Frigia». */
const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/**
 * Selector de escalas: un botón con la escala actual que abre un panel con buscador y las escalas
 * agrupadas. Usa <dialog>: va en la capa superior y Escape y el foco los resuelve el navegador.
 */
export default function ScalePicker({ value, onChange, label = 'Escala' }: ScalePickerProps) {
    const triggerRef = useRef<HTMLButtonElement>(null);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const [query, setQuery] = useState('');

    const current = getScale(value);

    const groups = useMemo(() => {
        const q = plain(query.trim());
        return SCALE_GROUPS.map((group) => ({
            ...group,
            items: SCALES.filter(
                (s) =>
                    s.group === group.id &&
                    (!q ||
                        plain(s.name).includes(q) ||
                        plain(group.label).includes(q) ||
                        s.formula.join(' ').includes(query.trim())),
            ),
        })).filter((group) => group.items.length > 0);
    }, [query]);

    function open() {
        const dialog = dialogRef.current;
        const trigger = triggerRef.current;
        if (!dialog || !trigger) return;
        setQuery('');
        const desktop = window.matchMedia('(min-width: 721px)').matches;
        if (desktop) {
            // Escritorio: panel pegado debajo del botón, sin salirse de la pantalla.
            const r = trigger.getBoundingClientRect();
            const width = Math.min(360, window.innerWidth - 24);
            dialog.style.top = `${r.bottom + 6}px`;
            dialog.style.left = `${Math.max(12, Math.min(r.left, window.innerWidth - width - 12))}px`;
            dialog.style.maxHeight = `${Math.max(240, window.innerHeight - r.bottom - 18)}px`;
        } else {
            // Móvil: hoja inferior, la coloca el CSS.
            dialog.style.top = '';
            dialog.style.left = '';
            dialog.style.maxHeight = '';
        }
        dialog.showModal();
        requestAnimationFrame(() => {
            listRef.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'center' });
            // En móvil no se enfoca el buscador para no abrir el teclado sin que el usuario lo pida
            if (desktop) searchRef.current?.focus();
        });
    }

    function pick(scaleId: string) {
        onChange(scaleId);
        dialogRef.current?.close();
    }

    return (
        <div className="th-field">
            <span className="lb th-label"><ScaleIcon />{label}</span>
            <button
                ref={triggerRef}
                type="button"
                className="th-select th-scale-trigger"
                aria-haspopup="dialog"
                aria-label={`${label}: ${current?.name ?? ''}`}
                onClick={open}
            >
                <span>{current?.name ?? 'Elegir escala'}</span>
            </button>

            <dialog
                ref={dialogRef}
                className="th-scale-dialog"
                aria-label="Elegir escala"
                onClick={(e) => {
                    if (e.target === e.currentTarget) e.currentTarget.close();
                }}
            >
                <div className="th-scale-head">
                    <input
                        ref={searchRef}
                        className="th-scale-search"
                        type="search"
                        placeholder="Buscar escala o modo…"
                        aria-label="Buscar escala"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key !== 'Enter') return;
                            e.preventDefault();
                            const first = groups[0]?.items[0];
                            if (first) pick(first.id);
                        }}
                    />
                    <button type="button" className="th-scale-close" onClick={() => dialogRef.current?.close()}>
                        Cerrar
                    </button>
                </div>

                <div ref={listRef} className="th-scale-list">
                    {groups.length === 0 && (
                        <p className="th-muted th-scale-empty">Ninguna escala coincide con la búsqueda.</p>
                    )}
                    {groups.map((group) => (
                        <div key={group.id} role="group" aria-label={group.label}>
                            <p className="th-scale-group">{group.label}</p>
                            {group.items.map((s) => (
                                <button
                                    key={s.id}
                                    type="button"
                                    className="th-scale-item"
                                    aria-pressed={s.id === value}
                                    onClick={() => pick(s.id)}
                                >
                                    <span>{s.name}</span>
                                    <span className="th-scale-formula">{s.formula.join(' ')}</span>
                                </button>
                            ))}
                        </div>
                    ))}
                </div>
            </dialog>
        </div>
    );
}