import 'server-only';

import { and, asc, desc, eq, isNull, sql } from 'drizzle-orm';
import type { ChartStyle } from '@/domain/chart/types';
import { SCHEMA_VERSION } from '@/domain/song/migrate';
import type { Song, SongSummary } from '@/domain/song/types';
import { getDb, type Database } from '@/server/db/client';
import {
    findGenre,
    GENERAL,
    isGeneralScope,
    resolveAlbum,
    resolveArtist,
    resolveGenre,
    type Scope,
} from '@/server/db/entities';
import {
    genres,
    songGenres,
    songs,
    songVersions,
    type NewSongRow,
    type NewSongVersionRow,
    type SongRow,
    type SongVersionRow,
} from '@/server/db/schema';
import type { SongRepository } from './repository';

/** Lo que necesita escribir los estilos: sirve tanto la conexión como una transacción. */
type Writer = Pick<Database, 'insert' | 'delete'>;

/** Une cada canción con su versión por defecto, que es la que ve el resto de la aplicación. */
const defaultVersion = and(eq(songVersions.songId, songs.id), eq(songVersions.isDefault, true));

/** Las canciones de la biblioteca general: sin dueño personal ni de equipo. */
const generalSongs = and(isNull(songs.ownerUserId), isNull(songs.ownerTeamId));

function toSong(song: SongRow, version: SongVersionRow, genreList: string[]): Song {
    return {
        schemaVersion: version.schemaVersion,
        id: song.id,
        title: song.title,
        artist: song.artist,
        album: song.album,
        genres: genreList,
        ...(song.imageUrl ? { imageUrl: song.imageUrl } : {}),
        key: version.key,
        tempo: version.tempo,
        compas: version.compas,
        body: version.body,
        ...(version.chart ? { chart: version.chart } : {}),
        ...(song.createdBy ? { ownerId: song.createdBy } : {}),
        createdAt: song.createdAt.toISOString(),
        updatedAt: song.updatedAt.toISOString(),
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

/** Los repetidos se descartan. Los estilos que no existen solo se crean si `createMissing` (canciones generales). */
async function resolveGenres(db: Database, names: string[], createMissing: boolean): Promise<string[]> {
    const ids = new Set<string>();
    for (const name of names) {
        const id = createMissing ? await resolveGenre(db, name) : await findGenre(db, name);
        if (id) ids.add(id);
    }
    return [...ids];
}

/** Reemplaza los estilos de la canción. */
async function linkGenres(db: Writer, songId: string, genreIds: string[]): Promise<void> {
    await db.delete(songGenres).where(eq(songGenres.songId, songId));
    if (genreIds.length > 0) {
        await db.insert(songGenres).values(genreIds.map((genreId) => ({ songId, genreId })));
    }
}

async function loadSong(db: Database, id: string): Promise<Song | null> {
    const [row] = await db
        .select({ song: songs, version: songVersions })
        .from(songs)
        .innerJoin(songVersions, defaultVersion)
        .where(eq(songs.id, id))
        .limit(1);
    return row ? toSong(row.song, row.version, await genreNames(db, id)) : null;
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
                    key: songVersions.key,
                    tempo: songVersions.tempo,
                    compas: songVersions.compas,
                    updatedAt: songs.updatedAt,
                    sectionCount: sql<number>`coalesce(jsonb_array_length(${songVersions.chart} -> 'sections'), 0)`,
                    chartStyle: sql<string | null>`${songVersions.chart} ->> 'style'`,
                })
                .from(songs)
                .innerJoin(songVersions, defaultVersion)
                .where(generalSongs)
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
            return loadSong(getDb(), id);
        },

        async create(input, createdBy, scope: Scope = GENERAL) {
            const db = getDb();
            const artistId = await resolveArtist(db, input.artist, scope);
            const albumId = await resolveAlbum(db, input.album, artistId, scope);
            const genreIds = await resolveGenres(db, input.genres ?? [], isGeneralScope(scope));

            const id = await db.transaction(async (tx) => {
                const [song] = await tx
                    .insert(songs)
                    .values({
                        title: input.title,
                        artist: input.artist,
                        album: input.album,
                        artistId,
                        albumId,
                        imageUrl: input.imageUrl || null,
                        ...scope,
                        createdBy: createdBy ?? null,
                    })
                    .returning({ id: songs.id });
                if (!song) throw new Error('No se pudo crear la canción');

                await tx.insert(songVersions).values({
                    songId: song.id,
                    isDefault: true,
                    schemaVersion: SCHEMA_VERSION,
                    key: input.key,
                    tempo: input.tempo,
                    compas: input.compas,
                    body: input.body,
                    chart: input.chart ?? null,
                    createdBy: createdBy ?? null,
                });
                await linkGenres(tx, song.id, genreIds);
                return song.id;
            });

            const created = await loadSong(db, id);
            if (!created) throw new Error('No se pudo crear la canción');
            return created;
        },

        async update(id, changes) {
            const db = getDb();
            const { chart, imageUrl, genres: genreList, key, tempo, compas, body, ...info } = changes;

            // El dueño decide dónde se crean los grupos, álbumes y estilos nuevos.
            const [current] = await db
                .select({
                    artist: songs.artist,
                    album: songs.album,
                    ownerUserId: songs.ownerUserId,
                    ownerTeamId: songs.ownerTeamId,
                })
                .from(songs)
                .where(eq(songs.id, id))
                .limit(1);
            if (!current) return null;
            const scope: Scope = { ownerUserId: current.ownerUserId, ownerTeamId: current.ownerTeamId };

            const songValues: Partial<NewSongRow> = { ...info, updatedAt: new Date() };
            if (imageUrl !== undefined) songValues.imageUrl = imageUrl || null; // '' = quitar la imagen

            // Si cambia el grupo o el álbum, se vuelven a vincular (con el valor actual del que no cambie).
            if (changes.artist !== undefined || changes.album !== undefined) {
                const artistId = await resolveArtist(db, changes.artist ?? current.artist, scope);
                songValues.artistId = artistId;
                songValues.albumId = await resolveAlbum(db, changes.album ?? current.album, artistId, scope);
            }

            const genreIds =
                genreList !== undefined ? await resolveGenres(db, genreList, isGeneralScope(scope)) : undefined;

            // Los datos musicales viven en la versión por defecto.
            const versionValues: Partial<NewSongVersionRow> = { updatedAt: new Date() };
            if (key !== undefined) versionValues.key = key;
            if (tempo !== undefined) versionValues.tempo = tempo;
            if (compas !== undefined) versionValues.compas = compas;
            if (body !== undefined) versionValues.body = body;
            if (chart !== undefined) versionValues.chart = chart; // null elimina el chart
            const touchesVersion =
                key !== undefined || tempo !== undefined || compas !== undefined || body !== undefined || chart !== undefined;

            const found = await db.transaction(async (tx) => {
                const rows = await tx.update(songs).set(songValues).where(eq(songs.id, id)).returning({ id: songs.id });
                if (rows.length === 0) return false;
                if (touchesVersion) {
                    await tx
                        .update(songVersions)
                        .set(versionValues)
                        .where(and(eq(songVersions.songId, id), eq(songVersions.isDefault, true)));
                }
                if (genreIds) await linkGenres(tx, id, genreIds);
                return true;
            });

            return found ? loadSong(db, id) : null;
        },

        async remove(id) {
            const rows = await getDb().delete(songs).where(eq(songs.id, id)).returning({ id: songs.id });
            return rows.length > 0;
        },
    };
}