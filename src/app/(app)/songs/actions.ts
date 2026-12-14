'use server';

import { revalidatePath } from 'next/cache';
import { can } from '@/domain/auth/roles';
import type { CatalogKind } from '@/domain/song/names';
import { listGenreNames, searchCatalogNames } from '@/server/catalog/search';
import { getCurrentUser } from '@/server/auth/session';
import { authorizeSong, canViewSongById } from '@/server/auth/song-access';
import { updateSong } from '@/server/songs';
import { toggleFavorite } from '@/server/songs/favorites';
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


/** Sugerencias para los selectores del formulario de canción (solo para quien puede crearlas o editarlas). */
export async function searchCatalogAction(kind: CatalogKind, q: string, artistName = ''): Promise<string[]> {
    const user = await getCurrentUser();
    if (!user || !(can(user.role, 'song:create') || can(user.role, 'song:update'))) return [];
    if (kind !== 'artist' && kind !== 'album' && kind !== 'genre') return [];
    return searchCatalogNames(kind, String(q).slice(0, 100), String(artistName).slice(0, 200));
}

/** Estilos disponibles para el selector del formulario de canción. */
export async function listGenresAction(): Promise<string[]> {
    const user = await getCurrentUser();
    if (!user || !(can(user.role, 'song:create') || can(user.role, 'song:update'))) return [];
    return listGenreNames();
}