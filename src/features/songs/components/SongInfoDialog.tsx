'use client';

import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import { SONG_KEYS } from '@/domain/music/core/key';
import { COMPAS_OPTIONS, TEMPO_MAX, TEMPO_MIN } from '@/domain/song/constants';
import type { SongInput } from '@/domain/song/types';

/** Los datos básicos de una canción (sin la letra ni el chart). */
export type SongInfo = Pick<SongInput, 'title' | 'artist' | 'album' | 'imageUrl' | 'key' | 'tempo' | 'compas'>;

interface SongInfoDialogProps {
    id: string;
    info: SongInfo;
    open: boolean;
    onClose: () => void;
}

/** Modal para editar los datos básicos de la canción. El formulario solo existe mientras está abierto. */
export default function SongInfoDialog({ id, info, open, onClose }: SongInfoDialogProps) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog ref={ref} className="modal song-info" aria-labelledby="song-info-title" onClose={onClose}
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            {open && <InfoForm id={id} info={info} onClose={onClose} />}
        </dialog>
    );
}

function InfoForm({ id, info, onClose }: Omit<SongInfoDialogProps, 'open'>) {
    const router = useRouter();
    const [form, setForm] = useState<SongInfo>({ ...info, imageUrl: info.imageUrl ?? '' });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const set = <K extends keyof SongInfo>(field: K, value: SongInfo[K]) =>
        setForm((f) => ({ ...f, [field]: value }));

    const valid = form.title.trim() !== '';
    const keys = SONG_KEYS.includes(form.key) ? SONG_KEYS : [form.key, ...SONG_KEYS];
    const compasKnown = (COMPAS_OPTIONS as readonly string[]).includes(form.compas);

    async function submit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!valid || saving) return;
        setSaving(true);
        setError(null);
        try {
            const res = await fetch(`/api/songs/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...form,
                    title: form.title.trim(),
                    // '' = quitar la portada
                    imageUrl: (form.imageUrl ?? '').trim(),
                }),
            });
            const data = (await res.json().catch(() => null)) as { error?: string } | null;
            if (!res.ok) throw new Error(data?.error ?? 'No se pudo guardar');
            router.refresh();
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error desconocido');
            setSaving(false);
        }
    }

    return (
        <form className="modal-body" onSubmit={submit}>
            <h2 id="song-info-title">Datos de la canción</h2>

            <label className="tool-field">
                <span className="tool-label">Título</span>
                <input className="tool-input" value={form.title} autoFocus required
                    onChange={(e) => set('title', e.target.value)} />
            </label>
            <label className="tool-field">
                <span className="tool-label">Artista</span>
                <input className="tool-input" value={form.artist}
                    onChange={(e) => set('artist', e.target.value)} />
            </label>
            <label className="tool-field">
                <span className="tool-label">Álbum</span>
                <input className="tool-input" value={form.album}
                    onChange={(e) => set('album', e.target.value)} />
            </label>
            <label className="tool-field">
                <span className="tool-label">URL de la portada</span>
                <input className="tool-input" type="url" value={form.imageUrl ?? ''} placeholder="https://…"
                    onChange={(e) => set('imageUrl', e.target.value)} />
            </label>

            <div className="tool-grid-3">
                <label className="tool-field">
                    <span className="tool-label">Tonalidad</span>
                    <select className="tool-select" value={form.key} onChange={(e) => set('key', e.target.value)}>
                        {keys.map((k) => <option key={k} value={k}>{k}</option>)}
                    </select>
                </label>
                <label className="tool-field">
                    <span className="tool-label">Tempo (BPM)</span>
                    <input className="tool-input" type="number" inputMode="numeric"
                        min={TEMPO_MIN} max={TEMPO_MAX} value={form.tempo || ''}
                        onChange={(e) => set('tempo', Number(e.target.value))} />
                </label>
                <label className="tool-field">
                    <span className="tool-label">Compás</span>
                    <select className="tool-select" value={form.compas} onChange={(e) => set('compas', e.target.value)}>
                        {COMPAS_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                        {!compasKnown && <option value={form.compas}>{form.compas}</option>}
                    </select>
                </label>
            </div>

            {error && <p role="alert" className="form-error">{error}</p>}

            <div className="modal-actions">
                <button type="button" className="ghost-btn" onClick={onClose} disabled={saving}>Cancelar</button>
                <button type="submit" className="primary-btn" disabled={!valid || saving}>
                    {saving ? 'Guardando…' : 'Guardar'}
                </button>
            </div>
        </form>
    );
}