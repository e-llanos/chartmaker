'use client';

import { useState, type ReactNode } from 'react';
import { LuPencil } from 'react-icons/lu';
import type { SongInfo } from '@/domain/song/types';
import SongInfoDialog from './SongInfoDialog';

interface SongInfoButtonProps {
    id: string;
    info: SongInfo;
    className?: string;
    /** Contenido del botón (por defecto, icono + «Editar»). */
    children?: ReactNode;
}

/** Botón que abre el modal para editar los datos básicos de la canción. */
export default function SongInfoButton({ id, info, className = 'song-info-btn', children }: SongInfoButtonProps) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button
                type="button"
                className={className}
                aria-label="Editar datos de la canción"
                title="Editar datos de la canción"
                aria-haspopup="dialog"
                onClick={() => setOpen(true)}
            >
                {children ?? (
                    <>
                        <LuPencil size={16} aria-hidden="true" />
                        <span>Editar</span>
                    </>
                )}
            </button>
            <SongInfoDialog id={id} info={info} open={open} onClose={() => setOpen(false)} />
        </>
    );
}