'use server';

import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/server/auth/session';
import { getSongById } from '@/server/songs';
import { toggleFavorite } from '@/server/songs/favorites';
import { authorizeAction } from '@/server/auth/guard';
import { updateSong } from '@/server/songs';
import { parseSongInfo } from '@/validation/song';
import type { ActionResult } from '@/validation/result';

export async function toggleFavoriteAction(formData: FormData): Promise<void> {
    const user = await getCurrentUser();
    if (!user) throw new Error('Inicia sesión para guardar canciones');

    const songId = formData.get('songId');
    if (typeof songId !== 'string' || !(await getSongById(songId))) return;

    await toggleFavorite(user.id, songId);
    revalidatePath('/songs', 'layout');
}

export async function updateSongInfoAction(id: string, data: unknown): Promise<ActionResult> {
    const auth = await authorizeAction('song:update');
    if (!auth.ok) return auth;

    const parsed = parseSongInfo(data);
    if (!parsed.ok) return parsed;

    const song = await updateSong(id, parsed.value);
    if (!song) return { ok: false, error: 'Canción no encontrada' };

    revalidatePath(`/songs/${id}`, 'layout');
    revalidatePath('/songs');
    return { ok: true };
}