import { Suspense } from 'react';
import { notFound, redirect } from 'next/navigation';
import SongWorkspace from '@/features/songs/components/SongWorkspace';
import SongsBreadcrumbs from '@/features/songs/components/SongsBreadcrumbs';
import ViewSkeleton from '@/shared/ui/ViewSkeleton';
import { getSongById } from '@/server/songs';
import { parseView, songPath, type SongScope } from '@/config/routes';
import { canSong } from '@/domain/auth/song-access';
import { getCurrentUser } from '@/server/auth/session';
import { getActor, getSongOwner } from '@/server/auth/song-access';
import { songScopeOf } from '@/server/songs/scope';
import { forkSongAction } from '../actions';

export interface SongPageProps {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ view?: string | string[] }>;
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

async function SongLoader({ params, searchParams, scope }: SongPageProps) {
    const { id } = await params;
    const { view } = await searchParams;
    const [song, owner, user] = await Promise.all([getSongById(id), getSongOwner(id), getCurrentUser()]);
    if (!song || !owner) notFound();

    const actor = user ? await getActor(user) : null;
    // Una canción privada de otra persona se comporta como si no existiera.
    if (!canSong('view', actor, owner)) notFound();

    // Una sola URL por canción: las propias viven en /songs/mine/:id y el resto en /songs/:id.
    const actual = songScopeOf(owner);
    if (actual !== scope) redirect(songPath(id, parseView(view), actual));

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
                    initialView={parseView(view)}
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