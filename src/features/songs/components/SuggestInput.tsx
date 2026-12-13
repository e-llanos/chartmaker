'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { searchCatalogAction } from '@/app/(app)/songs/actions';
import { cleanName, nameKey } from '@/domain/song/names';

interface SuggestInputProps {
    kind: 'artist' | 'album';
    label: string;
    value: string;
    placeholder?: string;
    /** Para los álbumes: solo se sugieren los de este grupo. */
    artistName?: string;
    /** Se escribe en el campo. */
    onValueChange: (value: string) => void;
    /** Se elige una sugerencia, o "Crear". */
    onPick: (value: string) => void;
}

interface Item {
    label: string;
    create: boolean;
}

export default function SuggestInput({
    kind, label, value, placeholder, artistName, onValueChange, onPick,
}: SuggestInputProps) {
    const listId = useId();
    const listRef = useRef<HTMLUListElement>(null);
    const request = useRef(0);
    const [open, setOpen] = useState(false);
    const [options, setOptions] = useState<string[]>([]);
    const [active, setActive] = useState(-1);

    const clean = cleanName(value);
    // Solo se sugiere mientras se escribe: sin texto no hay lista.
    const showing = open && clean !== '';

    useEffect(() => {
        if (!showing) return;
        const id = ++request.current;
        const timer = setTimeout(async () => {
            const found = await searchCatalogAction(kind, clean, artistName);
            if (id === request.current) setOptions(found);
        }, 150);
        return () => clearTimeout(timer);
    }, [showing, clean, kind, artistName]);

    const exists = options.some((o) => nameKey(o) === nameKey(clean));
    const items: Item[] = showing
        ? [
            ...options.map((o) => ({ label: o, create: false })),
            ...(!exists ? [{ label: clean, create: true }] : []),
        ]
        : [];

    // La opción marcada con las flechas siempre queda a la vista dentro de la lista.
    useEffect(() => {
        if (active < 0) return;
        listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' });
    }, [active]);

    function pick(name: string) {
        onPick(name);
        setOpen(false);
        setActive(-1);
    }

    function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (clean) setOpen(true);
            setActive((i) => Math.min(i + 1, items.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((i) => Math.max(i - 1, 0));
        } else if (e.key === 'Escape') {
            setOpen(false);
        } else if (e.key === 'Enter') {
            const chosen = showing && active >= 0 ? items[active] : undefined;
            if (chosen) {
                e.preventDefault();
                pick(chosen.label);
            }
        }
    }

    return (
        <div className="suggest">
            <label className="tool-field">
                <span className="tool-label">{label}</span>
                <input
                    className="tool-input"
                    role="combobox"
                    aria-expanded={items.length > 0}
                    aria-controls={listId}
                    aria-autocomplete="list"
                    autoComplete="off"
                    value={value}
                    placeholder={placeholder}
                    onChange={(e) => {
                        onValueChange(e.target.value);
                        setActive(-1);
                        setOpen(true);
                    }}
                    onBlur={() => setOpen(false)}
                    onKeyDown={onKeyDown}
                />
            </label>

            {items.length > 0 && (
                <ul id={listId} ref={listRef} role="listbox" className="suggest-list">
                    {items.map((item, i) => (
                        <li
                            key={`${item.create}-${item.label}`}
                            role="option"
                            aria-selected={i === active}
                            className={`suggest-item${item.create ? ' is-create' : ''}`}
                            // mousedown (y no click): se elige antes de que el campo pierda el foco
                            onMouseDown={(e) => {
                                e.preventDefault();
                                pick(item.label);
                            }}
                        >
                            {item.create ? <>Crear “{item.label}”</> : item.label}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}