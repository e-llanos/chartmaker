'use client';

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { LuCheck, LuChevronDown, LuSearch } from 'react-icons/lu';

export interface PickerOption {
    value: string;
    label: string;
    /** Texto secundario a la derecha (por ejemplo, la fórmula de un acorde). */
    hint?: string;
}

export interface PickerGroup {
    id: string;
    label: string;
    options: PickerOption[];
}

interface OptionPickerProps {
    label: string;
    icon?: ReactNode;
    value: string;
    onChange: (value: string) => void;
    /** Conviene pasar una constante definida fuera del componente. */
    groups: PickerGroup[];
    searchable?: boolean;
}

/** Medidas aproximadas del menú, para decidir hacia dónde abrirlo. */
const MENU_W = 320;
const MENU_H = 340;

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Selector personalizado: un botón que despliega, justo debajo, las opciones agrupadas y, si se pide, un buscador. */
export default function OptionPicker({ label, icon, value, onChange, groups, searchable = false }: OptionPickerProps) {
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [align, setAlign] = useState<'start' | 'end'>('start');
    const [side, setSide] = useState<'down' | 'up'>('down');
    const uid = useId();
    const labelId = `${uid}-label`;
    const valueId = `${uid}-value`;

    const current = useMemo(
        () => groups.flatMap((g) => g.options).find((o) => o.value === value),
        [groups, value],
    );

    const needle = plain(query.trim());
    const visible = useMemo(
        () =>
            groups
                .map((g) => {
                    const groupHit = needle !== '' && plain(g.label).includes(needle);
                    return {
                        ...g,
                        options:
                            !needle || groupHit
                                ? g.options
                                : g.options.filter((o) => plain(`${o.label} ${o.hint ?? ''}`).includes(needle)),
                    };
                })
                .filter((g) => g.options.length > 0),
        [groups, needle],
    );

    function close(refocus = false) {
        setOpen(false);
        setQuery('');
        if (refocus) triggerRef.current?.focus({ preventScroll: true });
    }

    function toggle() {
        if (open) {
            close();
            return;
        }
        const rect = triggerRef.current?.getBoundingClientRect();
        if (rect) {
            const below = window.innerHeight - rect.bottom;
            setAlign(rect.left + MENU_W > window.innerWidth - 8 ? 'end' : 'start');
            setSide(below < MENU_H && rect.top > below ? 'up' : 'down');
        }
        setOpen(true);
    }

    // Abierto: cierra al tocar fuera o con Escape y lleva la opción elegida a la vista
    useEffect(() => {
        if (!open) return;

        const onPointerDown = (e: PointerEvent) => {
            if (!rootRef.current?.contains(e.target as Node)) {
                setOpen(false);
                setQuery('');
            }
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setOpen(false);
                setQuery('');
                triggerRef.current?.focus({ preventScroll: true });
            }
        };
        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);

        // Centra la opción elegida moviendo solo la lista (scrollIntoView también desplazaría la página)
        const list = listRef.current;
        const selected = list?.querySelector<HTMLElement>('[aria-selected="true"]');
        if (list && selected) {
            const offset = selected.getBoundingClientRect().top - list.getBoundingClientRect().top;
            list.scrollTop += offset - (list.clientHeight - selected.clientHeight) / 2;
        }

        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    function pick(next: string) {
        onChange(next);
        close(true);
    }

    return (
        <div className="th-field" ref={rootRef}>
            <span className="lb th-label" id={labelId}>{icon}{label}</span>
            <div className="th-pick-wrap">
                <button
                    ref={triggerRef}
                    type="button"
                    className="th-pick"
                    title={current?.label}
                    aria-haspopup="listbox"
                    aria-expanded={open}
                    aria-labelledby={`${labelId} ${valueId}`}
                    onClick={toggle}
                >
                    <span className="th-pick-value" id={valueId}>{current?.label ?? '—'}</span>
                    <LuChevronDown className="th-pick-chevron" aria-hidden="true" />
                </button>

                {open && (
                    <div ref={menuRef} className="th-menu" data-align={align} data-side={side}>
                        {searchable && (
                            <label className="th-menu-search">
                                <LuSearch aria-hidden="true" />
                                <input
                                    ref={searchRef}
                                    type="search"
                                    value={query}
                                    placeholder="Buscar…"
                                    aria-label={`Buscar en ${label.toLowerCase()}`}
                                    onChange={(e) => setQuery(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key !== 'Enter') return;
                                        e.preventDefault();
                                        const first = visible[0]?.options[0];
                                        if (first) pick(first.value);
                                    }}
                                />
                            </label>
                        )}

                        <div ref={listRef} className="th-menu-list" role="listbox" aria-labelledby={labelId}>
                            {visible.length === 0 && <p className="th-menu-empty">Sin resultados</p>}
                            {visible.map((g) => (
                                <div key={g.id} className="th-menu-group">
                                    {groups.length > 1 && <p className="th-menu-group-label">{g.label}</p>}
                                    {g.options.map((o) => {
                                        const selected = o.value === value;
                                        return (
                                            <button
                                                key={o.value}
                                                type="button"
                                                role="option"
                                                aria-selected={selected}
                                                className="th-menu-item"
                                                onClick={() => pick(o.value)}
                                            >
                                                <span className="th-menu-name">{o.label}</span>
                                                {o.hint && <span className="th-menu-hint">{o.hint}</span>}
                                                {selected && <LuCheck className="th-menu-check" aria-hidden="true" />}
                                            </button>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}