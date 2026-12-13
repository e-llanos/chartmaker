import 'server-only';

import { asc, desc, eq, sql } from 'drizzle-orm';
import type { ChartStyle } from '@/domain/chart/types';
import { SCHEMA_VERSION } from '@/domain/song/migrate';
import type { Song, SongSummary } from '@/domain/song/types';
import { getDb, type Database } from '@/server/db/client';
import { genres, songGenres, songs, type NewSongRow, type SongRow } from '@/server/db/schema';
import { resolveAlbum, resolveArtist, resolveGenre } from '@/server/db/entities';
import type { SongRepository } from './repository';

function toSong(row: SongRow, genreNames: string[]): Song {
    return {
        schemaVersion: row.schemaVersion,
        id: row.id,
        title: row.title,
        artist: row.artist,
        album: row.album,
        genres: genreNames,
        ...(row.imageUrl ? { imageUrl: row.imageUrl } : {}),
        key: row.key,
        tempo: row.tempo,
        compas: row.compas,
        body: row.body,
        ...(row.chart ? { chart: row.chart } : {}),
        ...(row.ownerId ? { ownerId: row.ownerId } : {}),
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
    };
}

async function genreNames(db: Database, songId: string): Promise<string[]> {
    const rows = await db
        .select({ name: genres.name })
        .from(songGenres)
        .innerJoin(genres, eq(songGenres.genreId, genres.id))
        .where(eq(songGenres.songId, songId))
        .orderBy(asc(genres.name));
    return rows.map((r) => r.name);
}

/** Reemplaza los estilos de la canción; los que no existen se crean. */
async function setSongGenres(db: Database, songId: string, names: string[]): Promise<void> {
    const ids = new Set<string>();
    for (const name of names) {
        const id = await resolveGenre(db, name);
        if (id) ids.add(id);
    }
    await db.delete(songGenres).where(eq(songGenres.songId, songId));
    if (ids.size > 0) {
        await db.insert(songGenres).values([...ids].map((genreId) => ({ songId, genreId })));
    }
}

/** Repositorio sobre PostgreSQL. La conexión se abre al primer uso. */
export function createPostgresSongRepository(): SongRepository {
    return {
        async list() {
            // Solo se piden las columnas del listado: no se transfiere el cifrado ni el chart.
            const rows = await getDb()
                .select({
                    id: songs.id,
                    title: songs.title,
                    artist: songs.artist,
                    imageUrl: songs.imageUrl,
                    key: songs.key,
                    tempo: songs.tempo,
                    compas: songs.compas,
                    updatedAt: songs.updatedAt,
                    sectionCount: sql<number>`coalesce(jsonb_array_length(${songs.chart} -> 'sections'), 0)`,
                    chartStyle: sql<string | null>`${songs.chart} ->> 'style'`,
                })
                .from(songs)
                .orderBy(desc(songs.updatedAt));

            return rows.map<SongSummary>((r) => ({
                id: r.id,
                title: r.title,
                artist: r.artist,
                ...(r.imageUrl ? { imageUrl: r.imageUrl } : {}),
                key: r.key,
                tempo: r.tempo,
                compas: r.compas,
                updatedAt: r.updatedAt.toISOString(),
                hasChart: r.sectionCount > 0,
                ...(r.sectionCount > 0 && r.chartStyle ? { chartStyle: r.chartStyle as ChartStyle } : {}),
            }));
        },

        async get(id) {
            const db = getDb();
            const [row] = await db.select().from(songs).where(eq(songs.id, id)).limit(1);
            return row ? toSong(row, await genreNames(db, id)) : null;
        },

        async create(input, ownerId) {
            const db = getDb();
            const artistId = await resolveArtist(db, input.artist);
            const albumId = await resolveAlbum(db, input.album, artistId);
            const [row] = await db
                .insert(songs)
                .values({
                    ownerId: ownerId ?? null,
                    schemaVersion: SCHEMA_VERSION,
                    title: input.title,
                    artist: input.artist,
                    album: input.album,
                    artistId,
                    albumId,
                    imageUrl: input.imageUrl || null,
                    key: input.key,
                    tempo: input.tempo,
                    compas: input.compas,
                    body: input.body,
                    chart: input.chart ?? null,
                })
                .returning();
            if (!row) throw new Error('No se pudo crear la canción');
            await setSongGenres(db, row.id, input.genres ?? []);
            return toSong(row, await genreNames(db, row.id));
        },

        async update(id, changes) {
            const db = getDb();
            const { chart, imageUrl, genres: genreList, ...fields } = changes;
            const values: Partial<NewSongRow> = { ...fields, updatedAt: new Date() };
            if (imageUrl !== undefined) values.imageUrl = imageUrl || null; // '' = quitar la imagen
            if (chart !== undefined) values.chart = chart; // null elimina el chart

            // Si cambia el artista o el álbum, se vuelven a vincular (con el valor actual del que no cambie).
            if (changes.artist !== undefined || changes.album !== undefined) {
                const [current] = await db
                    .select({ artist: songs.artist, album: songs.album })
                    .from(songs)
                    .where(eq(songs.id, id))
                    .limit(1);
                if (!current) return null;
                const artistId = await resolveArtist(db, changes.artist ?? current.artist);
                values.artistId = artistId;
                values.albumId = await resolveAlbum(db, changes.album ?? current.album, artistId);
            }

            const [row] = await db.update(songs).set(values).where(eq(songs.id, id)).returning();
            if (!row) return null;
            if (genreList !== undefined) await setSongGenres(db, id, genreList);
            return toSong(row, await genreNames(db, id));
        },

        async remove(id) {
            const rows = await getDb().delete(songs).where(eq(songs.id, id)).returning({ id: songs.id });
            return rows.length > 0;
        },
    };
}