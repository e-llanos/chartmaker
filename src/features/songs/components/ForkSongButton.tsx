'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LuGitFork } from 'react-icons/lu';
import type { ForkResult } from '@/domain/song/fork';

interface ForkSongButtonProps {
    id: string;
    action: (id: string) => Promise<ForkResult>;
}

/** Fila "Crear mi versión" de las preferencias: copia la canción a la biblioteca personal. */
export default function ForkSongButton({ id, action }: ForkSongButtonProps) {
    const router = useRouter();
    const [busy, setBusy] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    async function fork() {
        setBusy(true);
        setError(null);
        const result = await action(id);
        if (!result.ok) {
            setError(result.error);
            setBusy(false);
            return;
        }
        router.push(`/songs/${result.id}`);
        router.refresh();
    }

    return (
        <>
            <button type="button" className="pref-row pref-action" disabled={busy} onClick={fork}>
                <span className="pref-label">
                    <LuGitFork size={18} aria-hidden="true" />
                    {busy ? 'Creando…' : 'Crear mi versión'}
                </span>
            </button>
            {error && <p role="alert" className="form-error">{error}</p>}
        </>
    );
}