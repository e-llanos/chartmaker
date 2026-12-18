import { Suspense } from 'react';
import { notFound, redirect } from 'next/navigation';
import SongWorkspace from '@/features/songs/components/SongWorkspace';
import SongsBreadcrumbs from '@/features/songs/components/SongsBreadcrumbs';
import ViewSkeleton from '@/shared/ui/ViewSkeleton';
import { getSongById } from '@/server/songs';
import { DEFAULT_VIEW, isSongView, songPath, songScope, type SongScope, type SongView } from '@/config/routes';
import { canSong } from '@/domain/auth/song-access';
import { isPersonalSong } from '@/domain/song/ownership';
import { getCurrentUser } from '@/server/auth/session';
import { getActor, getSongOwner } from '@/server/auth/song-access';
import { forkSongAction } from '../actions';

/** Parámetros de ruta: `format` solo existe en /songs/:id/:format (el formato principal no lleva sufijo). */
export interface SongRouteProps {
    params: Promise<{ id: string; format?: string }>;
}

interface SongPageProps extends SongRouteProps {
    scope: SongScope;
}

export default function SongPageContent(props: SongPageProps) {
    return (
        <Suspense
            fallback={
                <main className="page-song">
                    <ViewSkeleton />
                </main>
            }
        >
            <SongLoader {...props} />
        </Suspense>
    );
}

async function SongLoader({ params, scope }: SongPageProps) {
    const { id, format } = await params;

    let view: SongView = DEFAULT_VIEW;
    if (format !== undefined) {
        if (!isSongView(format)) notFound();
        // El formato principal vive en /songs/:id, sin sufijo.
        if (format === DEFAULT_VIEW) redirect(songPath(id, DEFAULT_VIEW, scope));
        view = format;
    }

    const [song, owner, user] = await Promise.all([getSongById(id), getSongOwner(id), getCurrentUser()]);
    if (!song || !owner) notFound();

    const actor = user ? await getActor(user) : null;
    // Una canción privada de otra persona se comporta como si no existiera.
    if (!canSong('view', actor, owner)) notFound();

    // Respaldo para enlaces viejos: una sola URL por canción.
    const actual = songScope(isPersonalSong(owner));
    if (actual !== scope) redirect(songPath(id, view, actual));

    const crumbs =
        scope === 'mine'
            ? [
                { label: 'Canciones', href: '/songs' },
                { label: 'Mis canciones', href: '/songs?view=mine' },
                { label: song.title || 'Sin título' },
            ]
            : [{ label: 'Canciones', href: '/songs' }, { label: song.title || 'Sin título' }];

    return (
        <>
            {/* Fuera de la columna centrada: arriba a la izquierda del área principal */}
            <SongsBreadcrumbs items={crumbs} />
            <main className="page-song">
                <SongWorkspace
                    song={song}
                    scope={scope}
                    initialView={view}
                    canEdit={canSong('edit', actor, owner)}
                    canDelete={canSong('delete', actor, owner)}
                    canExportFile={canSong('export', actor, owner)}
                    canFork={canSong('fork', actor, owner)}
                    forkAction={forkSongAction}
                />
            </main>
        </>
    );
}