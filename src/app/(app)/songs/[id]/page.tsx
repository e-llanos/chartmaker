import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import SongWorkspace from '@/features/songs/components/SongWorkspace';
import SongsBreadcrumbs from '@/features/songs/components/SongsBreadcrumbs';
import ViewSkeleton from '@/shared/ui/ViewSkeleton';
import { getSongById } from '@/server/songs';
import { parseView } from '@/config/routes';
import { canSong } from '@/domain/auth/song-access';
import { getCurrentUser } from '@/server/auth/session';
import { getActor, getSongOwner } from '@/server/auth/song-access';
import { forkSongAction } from '../actions';

interface PageProps {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ view?: string | string[] }>;
}

export default function SongPage({ params, searchParams }: PageProps) {
    return (
        <Suspense
            fallback={
                <main className="page-song">
                    <ViewSkeleton />
                </main>
            }
        >
            <SongLoader params={params} searchParams={searchParams} />
        </Suspense>
    );
}

async function SongLoader({ params, searchParams }: PageProps) {
    const { id } = await params;
    const { view } = await searchParams;
    const [song, owner, user] = await Promise.all([getSongById(id), getSongOwner(id), getCurrentUser()]);
    if (!song || !owner) notFound();

    const actor = user ? await getActor(user) : null;
    // Una canción privada de otra persona se comporta como si no existiera.
    if (!canSong('view', actor, owner)) notFound();

    return (
        <>
            {/* Fuera de la columna centrada: arriba a la izquierda del área principal */}
            <SongsBreadcrumbs items={[{ label: 'Canciones', href: '/songs' }, { label: song.title || 'Sin título' }]} />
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