'use client';

import { useMemo, useState, useTransition } from 'react';
import { LuCheck, LuPencil, LuPlus, LuTrash2, LuX } from 'react-icons/lu';
import SongCover from '@/features/songs/components/SongCover';
import type { ActionResult } from '@/validation/result';
import type { CatalogFields, CatalogRowData } from '../types';

export interface CatalogActions {
    create: (fields: CatalogFields) => Promise<ActionResult>;
    update: (id: string, fields: CatalogFields) => Promise<ActionResult>;
    remove: (id: string) => Promise<ActionResult>;
}

interface CatalogManagerProps {
    /** "grupo", "álbum", "estilo": se usa en los textos. */
    singular: string;
    /** Texto del campo principal ("Nombre", "Título"). */
    nameLabel: string;
    rows: CatalogRowData[];
    actions: CatalogActions;
    /** Muestra el campo de portada. */
    withImage?: boolean;
    /** Si se pasa, el formulario de creación pide el grupo (álbumes). */
    artistOptions?: { id: string; name: string }[];
    /** Explica qué pasa al eliminar algo que está en uso. */
    removeNote?: string;
}

const EMPTY: CatalogFields = { name: '', imageUrl: '', artistId: '' };

export default function CatalogManager({
    singular, nameLabel, rows, actions, withImage = false, artistOptions, removeNote,
}: CatalogManagerProps) {
    const [pending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);
    const [draft, setDraft] = useState<CatalogFields>(EMPTY);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [edit, setEdit] = useState<CatalogFields>(EMPTY);
    const [filter, setFilter] = useState('');

    const visible = useMemo(() => {
        const q = filter.trim().toLowerCase();
        return q ? rows.filter((r) => `${r.name} ${r.detail ?? ''}`.toLowerCase().includes(q)) : rows;
    }, [rows, filter]);

    function run(op: () => Promise<ActionResult>, onDone?: () => void) {
        setError(null);
        startTransition(async () => {
            const result = await op();
            if (!result.ok) setError(result.error);
            else onDone?.();
        });
    }

    function create(e: React.FormEvent) {
        e.preventDefault();
        if (!draft.name.trim() || pending) return;
        run(() => actions.create(draft), () => setDraft(EMPTY));
    }

    function startEdit(row: CatalogRowData) {
        setEditingId(row.id);
        setEdit({ name: row.name, imageUrl: row.imageUrl ?? '', artistId: '' });
    }

    function save(id: string) {
        run(() => actions.update(id, edit), () => setEditingId(null));
    }

    function remove(row: CatalogRowData) {
        const used = row.songs > 0 && removeNote ? `\n\n${removeNote}` : '';
        if (!window.confirm(`¿Eliminar ${singular} "${row.name}"?${used}`)) return;
        run(() => actions.remove(row.id));
    }

    return (
        <div className="admin-catalog">
            <form className="admin-create" onSubmit={create}>
                <label className="tool-field">
                    <span className="tool-label">{nameLabel}</span>
                    <input
                        className="tool-input"
                        value={draft.name}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        placeholder={`Nuevo ${singular}`}
                        required
                    />
                </label>
                {artistOptions && (
                    <label className="tool-field">
                        <span className="tool-label">Grupo</span>
                        <select
                            className="tool-input"
                            value={draft.artistId}
                            onChange={(e) => setDraft({ ...draft, artistId: e.target.value })}
                        >
                            <option value="">Sin grupo</option>
                            {artistOptions.map((a) => (
                                <option key={a.id} value={a.id}>{a.name}</option>
                            ))}
                        </select>
                    </label>
                )}
                {withImage && (
                    <label className="tool-field">
                        <span className="tool-label">URL de la portada</span>
                        <input
                            className="tool-input"
                            type="url"
                            value={draft.imageUrl}
                            onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                            placeholder="https://…"
                        />
                    </label>
                )}
                <button type="submit" className="primary-btn" disabled={pending || !draft.name.trim()}>
                    <LuPlus size={16} aria-hidden="true" /> Crear
                </button>
            </form>

            {error && <p role="alert" className="form-error">{error}</p>}

            <input
                className="tool-input admin-filter"
                type="search"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder={`Buscar entre ${rows.length}`}
                aria-label={`Buscar ${singular}`}
            />

            {visible.length === 0 ? (
                <p className="cat-empty">No hay resultados.</p>
            ) : (
                <ul className="admin-list">
                    {visible.map((row) => (
                        <li key={row.id} className="admin-row">
                            {withImage && <SongCover src={row.imageUrl} size={40} />}

                            {editingId === row.id ? (
                                <div className="admin-edit">
                                    <input
                                        className="tool-input"
                                        value={edit.name}
                                        onChange={(e) => setEdit({ ...edit, name: e.target.value })}
                                        aria-label={nameLabel}
                                        autoFocus
                                    />
                                    {withImage && (
                                        <input
                                            className="tool-input"
                                            type="url"
                                            value={edit.imageUrl}
                                            onChange={(e) => setEdit({ ...edit, imageUrl: e.target.value })}
                                            placeholder="URL de la portada"
                                            aria-label="URL de la portada"
                                        />
                                    )}
                                </div>
                            ) : (
                                <span className="admin-row-main">
                                    <strong>{row.name}</strong>
                                    {row.detail && <span className="admin-row-sub">{row.detail}</span>}
                                </span>
                            )}

                            <span className="count-badge" title="Canciones">{row.songs}</span>

                            <span className="admin-row-actions">
                                {editingId === row.id ? (
                                    <>
                                        <button type="button" className="icon-btn" aria-label="Guardar" title="Guardar"
                                            disabled={pending || !edit.name.trim()} onClick={() => save(row.id)}>
                                            <LuCheck size={16} aria-hidden="true" />
                                        </button>
                                        <button type="button" className="icon-btn" aria-label="Cancelar" title="Cancelar"
                                            onClick={() => setEditingId(null)}>
                                            <LuX size={16} aria-hidden="true" />
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <button type="button" className="icon-btn" aria-label={`Editar ${row.name}`}
                                            title="Editar" onClick={() => startEdit(row)}>
                                            <LuPencil size={16} aria-hidden="true" />
                                        </button>
                                        <button type="button" className="icon-btn" aria-label={`Eliminar ${row.name}`}
                                            title="Eliminar" disabled={pending} onClick={() => remove(row)}>
                                            <LuTrash2 size={16} aria-hidden="true" />
                                        </button>
                                    </>
                                )}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}