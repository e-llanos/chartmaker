'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useContext } from 'react';
import { LuHeart, LuLibrary, LuListMusic, LuMusic, LuPlus } from 'react-icons/lu';
import { LibraryShellContext } from './LibraryShell';

interface LibrarySidebarProps {
    total: number;
    saved: number;
    /** Canciones personales del usuario. */
    mine: number;
    /** Crear o editar canciones: habilita la vista de gestión "Todas las canciones". */
    canManage: boolean;
}

export default function LibrarySidebar({ total, saved, mine, canManage }: LibrarySidebarProps) {
    const pathname = usePathname();
    const view = useSearchParams().get('view');
    const shell = useContext(LibraryShellContext);
    const close = () => shell?.closeDrawer();
    // Solo se marca en la lista; dentro de una canción no hay sección activa.
    const onList = pathname === '/songs';
    const current =
        view === 'saved' ? 'saved' : view === 'mine' ? 'mine' : view === 'all' && canManage ? 'all' : 'home';

    return (
        <aside id="lib-side" className="lib-side" aria-label="Biblioteca">
            <div className="lib-side-inner">
                <h2>Canciones</h2>

                <Link
                    href="/songs"
                    className="lib-side-link"
                    aria-current={onList && current === 'home' ? 'page' : undefined}
                    onClick={close}
                >
                    <LuLibrary size={16} aria-hidden="true" />
                    <span>Biblioteca</span>
                </Link>
                {canManage && (
                    <Link
                        href="/songs?view=all"
                        className="lib-side-link"
                        aria-current={onList && current === 'all' ? 'page' : undefined}
                        onClick={close}
                    >
                        <LuListMusic size={16} aria-hidden="true" />
                        <span>Todas las canciones</span>
                        <span className="count">{total}</span>
                    </Link>
                )}
                <Link
                    href="/songs?view=mine"
                    className="lib-side-link"
                    aria-current={onList && current === 'mine' ? 'page' : undefined}
                    onClick={close}
                >
                    <LuMusic size={16} aria-hidden="true" />
                    <span>Mis canciones</span>
                    <span className="count">{mine}</span>
                </Link>
                <Link
                    href="/songs?view=saved"
                    className="lib-side-link"
                    aria-current={onList && current === 'saved' ? 'page' : undefined}
                    onClick={close}
                >
                    <LuHeart size={16} aria-hidden="true" />
                    <span>Canciones guardadas</span>
                    <span className="count">{saved}</span>
                </Link>

                <p className="lib-side-label">Carpetas</p>
                <span className="lib-side-link is-soon" title="Próximamente">
                    <LuPlus size={16} aria-hidden="true" />
                    <span>Nueva carpeta</span>
                </span>
            </div>
        </aside>
    );
}