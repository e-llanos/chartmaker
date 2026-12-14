import { notFound } from 'next/navigation';
import { isSongView, songEditPath, songPath, VIEW_LABELS, type SongView } from '@/config/routes';
import SongsBreadcrumbs from '@/features/songs/components/SongsBreadcrumbs';
import FormatEditorPage from '@/features/songs/components/FormatEditorPage';
import { requireUser } from '@/server/auth/guard';
import { canSong } from '@/domain/auth/song-access';
import { getActor, getSongOwner } from '@/server/auth/song-access';
import { getSongById } from '@/server/songs';
import Forbidden from '@/shared/ui/Forbidden';

export interface EditorParams {
    params: Promise<{ id: string; format?: string }>;
    /** Formato fijo (la ruta /songs/:id/edit es el del cifrado); si falta, sale de la URL. */
    format?: SongView;
}

/** Carga la canción y abre el editor del formato. Lo comparten todas las rutas de edición. */
export default async function EditorLoader({ params, format }: EditorParams) {
    const { id, format: slug } = await params;
    const view = format ?? slug;
    if (!isSongView(view)) notFound();

    // Sin sesión lleva al login. Sin permiso sobre esta canción muestra el aviso.
    const user = await requireUser(songEditPath(id, view));
    const [song, owner] = await Promise.all([getSongById(id), getSongOwner(id)]);
    if (!song || !owner) notFound();

    const actor = await getActor(user);
    if (!canSong('view', actor, owner)) notFound();
    if (!canSong('edit', actor, owner)) return <Forbidden />;

    return (
        <>
            <SongsBreadcrumbs
                items={[
                    { label: 'Canciones', href: '/songs' },
                    { label: song.title || 'Sin título', href: songPath(song.id, view) },
                    { label: `Editar ${VIEW_LABELS[view].toLowerCase()}` },
                ]}
            />
            <FormatEditorPage song={song} format={view} />
        </>
    );
}