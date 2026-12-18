import 'server-only';

import { and, eq } from 'drizzle-orm';
import { getDb } from '@/server/db/client';
import { songGenres, songs, songVersions } from '@/server/db/schema';

/**
 * Copia la ficha y la versión por defecto de una canción a la biblioteca personal del usuario.
 * Si ya la bifurcó antes, devuelve esa copia en vez de crear otra. El permiso se comprueba antes de llamar.
 * Los nombres del grupo y del álbum se copian: si un administrador los renombra o elimina, la copia no cambia.
 */
export async function forkSong(sourceId: string, userId: string): Promise<{ id: string; existing: boolean } | null> {
    const db = getDb();

    const [previous] = await db
        .select({ id: songs.id })
        .from(songs)
        .where(and(eq(songs.forkedFromSongId, sourceId), eq(songs.ownerUserId, userId)))
        .limit(1);
    if (previous) return { id: previous.id, existing: true };

    const [source] = await db
        .select({ song: songs, version: songVersions })
        .from(songs)
        .innerJoin(songVersions, and(eq(songVersions.songId, songs.id), eq(songVersions.isDefault, true)))
        .where(eq(songs.id, sourceId))
        .limit(1);
    if (!source) return null;

    const { song, version } = source;
    const genreRows = await db
        .select({ genreId: songGenres.genreId })
        .from(songGenres)
        .where(eq(songGenres.songId, sourceId));

    const id = await db.transaction(async (tx) => {
        const [copy] = await tx
            .insert(songs)
            .values({
                title: song.title,
                artist: song.artist,
                album: song.album,
                imageUrl: song.imageUrl,
                artistId: song.artistId,
                albumId: song.albumId,
                ownerUserId: userId,
                createdBy: userId,
                forkedFromSongId: song.id,
            })
            .returning({ id: songs.id });
        if (!copy) throw new Error('No se pudo crear la copia');

        await tx.insert(songVersions).values({
            songId: copy.id,
            label: version.label,
            isDefault: true,
            schemaVersion: version.schemaVersion,
            key: version.key,
            tempo: version.tempo,
            compas: version.compas,
            body: version.body,
            chart: version.chart,
            createdBy: userId,
        });
        if (genreRows.length > 0) {
            await tx.insert(songGenres).values(genreRows.map((g) => ({ songId: copy.id, genreId: g.genreId })));
        }
        return copy.id;
    });

    return { id, existing: false };
}