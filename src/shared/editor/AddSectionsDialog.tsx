'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { LuSearch, LuX } from 'react-icons/lu';
import {
    SECTION_TYPES, SECTION_TYPE_KEYS, nextLabel,
    type SectionType, type SectionTypeConfig,
} from '@/domain/sections/section-types';
import SectionBadge from '@/shared/viewer/SectionBadge';

interface AddSectionsDialogProps {
    open: boolean;
    /** Cuántas secciones de cada tipo hay ya en la canción (numera las nuevas). */
    counts: Partial<Record<SectionType, number>>;
    onClose: () => void;
    onAdd: (types: SectionType[]) => void;
}

const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function AddSectionsDialog({ open, counts, onClose, onAdd }: AddSectionsDialogProps) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const d = ref.current;
        if (!d) return;
        if (open && !d.open) {
            d.showModal();
            d.querySelector<HTMLInputElement>('input[type="search"]')?.focus();
        }
        if (!open && d.open) d.close();
    }, [open]);

    return (
        <dialog
            ref={ref}
            className="add-sections"
            aria-labelledby="add-sections-title"
            onClose={onClose}
            onClick={(e) => { if (e.target === ref.current) onClose(); }}
        >
            {/* Montado solo al abrir: la búsqueda y la selección arrancan limpias */}
            {open && <Panel counts={counts} onClose={onClose} onAdd={onAdd} />}
        </dialog>
    );
}

function Panel({ counts, onClose, onAdd }: Omit<AddSectionsDialogProps, 'open'>) {
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState<SectionType[]>([]);

    const items = useMemo(
        () => SECTION_TYPE_KEYS.map((type) => {
            const t: SectionTypeConfig = SECTION_TYPES[type];
            const count = counts[type] ?? 0;
            return {
                type,
                label: nextLabel(type, count),
                color: t.color,
                badge: count || t.numbered ? `${t.abbr}${count + 1}` : t.abbr,
            };
        }),
        [counts],
    );

    const q = normalize(query.trim());
    const visible = q ? items.filter((i) => normalize(i.label).includes(q)) : items;

    function toggle(type: SectionType) {
        setSelected((cur) => (cur.includes(type) ? cur.filter((t) => t !== type) : [...cur, type]));
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();
        if (!selected.length) return;
        onAdd(selected);
        onClose();
    }

    return (
        <form className="as-form" onSubmit={submit}>
            <header className="as-head">
                <h2 id="add-sections-title">Añadir nuevas secciones</h2>
                <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar">
                    <LuX size={18} aria-hidden="true" />
                </button>
            </header>

            <label className="as-search">
                <LuSearch size={16} aria-hidden="true" />
                <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar una nueva sección"
                    aria-label="Buscar una nueva sección"
                />
            </label>

            <div className="as-list" role="group" aria-label="Secciones disponibles">
                {visible.map((i) => (
                    <label key={i.type} className="as-item">
                        <SectionBadge text={i.badge} color={i.color} />
                        <span className="as-name">{i.label}</span>
                        <input type="checkbox" checked={selected.includes(i.type)} onChange={() => toggle(i.type)} />
                    </label>
                ))}
                {visible.length === 0 && <p className="as-empty">Sin resultados</p>}
            </div>

            <footer className="as-foot">
                <button type="button" className="ghost-btn" onClick={onClose}>
                    Cancelar <kbd>Esc</kbd>
                </button>
                <button type="submit" className="primary-btn" disabled={selected.length === 0}>
                    Añadir{selected.length > 1 ? ` (${selected.length})` : ''} <kbd>↵</kbd>
                </button>
            </footer>
        </form>
    );
}