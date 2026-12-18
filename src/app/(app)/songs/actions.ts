'use server';

import { revalidatePath } from 'next/cache';
import type { CatalogKind } from '@/domain/song/names';
import type { ForkResult } from '@/domain/song/fork';
import { MAX_PERSONAL_SONGS } from '@/domain/auth/song-access';
import { listGenreNames, searchCatalogNames } from '@/server/catalog/search';
import { getCurrentUser } from '@/server/auth/session';
import { authorizeSong, canViewSongById } from '@/server/auth/song-access';
import { updateSong } from '@/server/songs';
import { countMine } from '@/server/songs/catalog';
import { toggleFavorite } from '@/server/songs/favorites';
import { forkSong } from '@/server/songs/fork';
import { parseSongInfo } from '@/validation/song';
import type { ActionResult } from '@/validation/result';

export async function toggleFavoriteAction(formData: FormData): Promise<void> {
    const user = await getCurrentUser();
    if (!user) throw new Error('Inicia sesión para guardar canciones');

    const songId = formData.get('songId');
    // Solo se pueden guardar canciones que la persona puede ver.
    if (typeof songId !== 'string' || !(await canViewSongById(songId))) return;

    await toggleFavorite(user.id, songId);
    revalidatePath('/songs', 'layout');
}

export async function updateSongInfoAction(id: string, data: unknown): Promise<ActionResult> {
    const access = await authorizeSong('edit', id);
    if (!access.ok) return { ok: false, error: access.error };

    const parsed = parseSongInfo(data);
    if (!parsed.ok) return parsed;

    const song = await updateSong(id, parsed.value);
    if (!song) return { ok: false, error: 'Canción no encontrada' };

    revalidatePath(`/songs/${id}`, 'layout');
    revalidatePath('/songs');
    return { ok: true };
}

/** "Crear mi versión": copia la canción a la biblioteca personal de quien la pide. */
export async function forkSongAction(id: string): Promise<ForkResult> {
    const access = await authorizeSong('fork', id);
    if (!access.ok) return { ok: false, error: access.error };

    if ((await countMine(access.user.id)) >= MAX_PERSONAL_SONGS) {
        return { ok: false, error: `Llegaste al límite de ${MAX_PERSONAL_SONGS} canciones personales` };
    }

    const result = await forkSong(id, access.user.id);
    if (!result) return { ok: false, error: 'Canción no encontrada' };

    revalidatePath('/songs', 'layout');
    return { ok: true, ...result };
}

/** Sugerencias para los selectores del formulario de canción (cualquier usuario con sesión). */
export async function searchCatalogAction(kind: CatalogKind, q: string, artistName = ''): Promise<string[]> {
    const user = await getCurrentUser();
    if (!user) return [];
    if (kind !== 'artist' && kind !== 'album' && kind !== 'genre') return [];
    return searchCatalogNames(kind, String(q).slice(0, 100), String(artistName).slice(0, 200));
}

/** Estilos disponibles para el selector del formulario de canción. */
export async function listGenresAction(): Promise<string[]> {
    const user = await getCurrentUser();
    if (!user) return [];
    return listGenreNames();
}