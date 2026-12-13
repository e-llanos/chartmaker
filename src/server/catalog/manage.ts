import 'server-only';

import { and, asc, count, eq, isNull } from 'drizzle-orm';
import { cleanName, nameKey } from '@/domain/song/names';
import type { CatalogFields, CatalogRowData } from '@/features/admin/types';
import { getDb, type Database } from '@/server/db/client';
import { albums, artists, genres, songGenres, songs } from '@/server/db/schema';
import type { Result } from '@/validation/result';

const MAX_NAME = 120;
const IMAGE_URL = /^(https?:\/\/|\/(?!\/))/i;

/** La gestión de administradores solo toca la biblioteca general: sin dueño personal ni de equipo. */
const generalArtist = and(isNull(artists.ownerUserId), isNull(artists.ownerTeamId));
const generalAlbum = and(isNull(albums.ownerUserId), isNull(albums.ownerTeamId));
const generalSong = and(isNull(songs.ownerUserId), isNull(songs.ownerTeamId));

type Done = Result<{ id: string }>;
const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });

/** Valida el nombre y la portada; devuelve los valores limpios. */
function checkFields(name: string, imageUrl: string): Result<{ name: string; key: string; imageUrl: string | null }> {
    const clean = cleanName(name);
    if (!clean) return fail('El nombre no puede estar vacío');
    if (clean.length > MAX_NAME) return fail(`El nombre es demasiado largo (máximo ${MAX_NAME} caracteres)`);
    const image = imageUrl.trim();
    if (image && !IMAGE_URL.test(image)) return fail('La portada debe empezar por http(s):// o /');
    return { ok: true, value: { name: clean, key: nameKey(clean), imageUrl: image || null } };
}

// ---------- Listados ----------

export async function listArtistRows(): Promise<CatalogRowData[]> {
    const songCount = count(songs.id);
    const rows = await getDb()
        .select({ id: artists.id, name: artists.name, imageUrl: artists.imageUrl, songs: songCount })
        .from(artists)
        .leftJoin(songs, and(eq(songs.artistId, artists.id), generalSong))
        .where(generalArtist)
        .groupBy(artists.id)
        .orderBy(asc(artists.name));
    return rows.map((r) => ({
        id: r.id,
        name: r.name,
        songs: r.songs,
        ...(r.imageUrl ? { imageUrl: r.imageUrl } : {}),
    }));
}

export async function listArtistOptions(): Promise<{ id: string; name: string }[]> {
    return getDb()
        .select({ id: artists.id, name: artists.name })
        .from(artists)
        .where(generalArtist)
        .orderBy(asc(artists.name));
}

export async function listAlbumRows(): Promise<CatalogRowData[]> {
    const songCount = count(songs.id);
    const rows = await getDb()
        .select({
            id: albums.id,
            name: albums.title,
            artistName: artists.name,
            imageUrl: albums.imageUrl,
            songs: songCount,
        })
        .from(albums)
        .leftJoin(artists, eq(albums.artistId, artists.id))
        .leftJoin(songs, and(eq(songs.albumId, albums.id), generalSong))
        .where(generalAlbum)
        .groupBy(albums.id, artists.name)
        .orderBy(asc(albums.title));
    return rows.map((r) => ({
        id: r.id,
        name: r.name,
        detail: r.artistName ?? 'Sin grupo',
        songs: r.songs,
        ...(r.imageUrl ? { imageUrl: r.imageUrl } : {}),
    }));
}

export async function listGenreRows(): Promise<CatalogRowData[]> {
    const songCount = count(songGenres.songId);
    const rows = await getDb()
        .select({ id: genres.id, name: genres.name, songs: songCount })
        .from(genres)
        .leftJoin(songGenres, eq(songGenres.genreId, genres.id))
        .groupBy(genres.id)
        .orderBy(asc(genres.name));
    return rows.map((r) => ({ id: r.id, name: r.name, songs: r.songs }));
}

// ---------- Grupos ----------

export async function createArtist(fields: CatalogFields): Promise<Done> {
    const checked = checkFields(fields.name, fields.imageUrl);
    if (!checked.ok) return checked;
    const { name, key, imageUrl } = checked.value;
    const db = getDb();

    const [dupe] = await db
        .select({ id: artists.id })
        .from(artists)
        .where(and(eq(artists.nameKey, key), generalArtist))
        .limit(1);
    if (dupe) return fail('Ya existe un grupo con ese nombre');

    const [row] = await db.insert(artists).values({ name, nameKey: key, imageUrl }).returning({ id: artists.id });
    return row ? { ok: true, value: { id: row.id } } : fail('No se pudo crear el grupo');
}

export async function updateArtist(id: string, fields: CatalogFields): Promise<Done> {
    const checked = checkFields(fields.name, fields.imageUrl);
    if (!checked.ok) return checked;
    const { name, key, imageUrl } = checked.value;
    const db = getDb();

    const [dupe] = await db
        .select({ id: artists.id })
        .from(artists)
        .where(and(eq(artists.nameKey, key), generalArtist))
        .limit(1);
    if (dupe && dupe.id !== id) return fail('Ya existe un grupo con ese nombre');

    await db.transaction(async (tx) => {
        await tx.update(artists).set({ name, nameKey: key, imageUrl }).where(and(eq(artists.id, id), generalArtist));
        // El nombre también se guarda en cada canción general. Las copias de otros usuarios no se tocan.
        await tx.update(songs).set({ artist: name }).where(and(eq(songs.artistId, id), generalSong));
    });
    return { ok: true, value: { id } };
}

export async function deleteArtist(id: string): Promise<Done> {
    const db = getDb();
    // Solo cuentan las canciones y álbumes generales: las copias de otros usuarios conservan su nombre.
    const [withSongs] = await db
        .select({ total: count() })
        .from(songs)
        .where(and(eq(songs.artistId, id), generalSong));
    if (withSongs && withSongs.total > 0) {
        return fail(`Tiene ${withSongs.total} canciones asociadas; cámbialas de grupo antes de eliminarlo`);
    }
    const [withAlbums] = await db
        .select({ total: count() })
        .from(albums)
        .where(and(eq(albums.artistId, id), generalAlbum));
    if (withAlbums && withAlbums.total > 0) {
        return fail(`Tiene ${withAlbums.total} álbumes asociados; elimínalos antes de borrar el grupo`);
    }
    await db.delete(artists).where(and(eq(artists.id, id), generalArtist));
    return { ok: true, value: { id } };
}

// ---------- Álbumes ----------

async function albumTaken(db: Database, key: string, artistId: string | null, exceptId?: string): Promise<boolean> {
    const [row] = await db
        .select({ id: albums.id })
        .from(albums)
        .where(
            and(
                eq(albums.titleKey, key),
                artistId ? eq(albums.artistId, artistId) : isNull(albums.artistId),
                generalAlbum,
            ),
        )
        .limit(1);
    return Boolean(row && row.id !== exceptId);
}

export async function createAlbum(fields: CatalogFields): Promise<Done> {
    const checked = checkFields(fields.name, fields.imageUrl);
    if (!checked.ok) return checked;
    const { name, key, imageUrl } = checked.value;
    const db = getDb();
    const artistId = fields.artistId || null;

    if (artistId) {
        const [artist] = await db
            .select({ id: artists.id })
            .from(artists)
            .where(and(eq(artists.id, artistId), generalArtist))
            .limit(1);
        if (!artist) return fail('El grupo elegido ya no existe');
    }
    if (await albumTaken(db, key, artistId)) return fail('Ese grupo ya tiene un álbum con ese título');

    const [row] = await db
        .insert(albums)
        .values({ title: name, titleKey: key, artistId, imageUrl })
        .returning({ id: albums.id });
    return row ? { ok: true, value: { id: row.id } } : fail('No se pudo crear el álbum');
}

export async function updateAlbum(id: string, fields: CatalogFields): Promise<Done> {
    const checked = checkFields(fields.name, fields.imageUrl);
    if (!checked.ok) return checked;
    const { name, key, imageUrl } = checked.value;
    const db = getDb();

    const [current] = await db
        .select({ artistId: albums.artistId })
        .from(albums)
        .where(and(eq(albums.id, id), generalAlbum))
        .limit(1);
    if (!current) return fail('El álbum ya no existe');
    if (await albumTaken(db, key, current.artistId, id)) return fail('Ese grupo ya tiene un álbum con ese título');

    await db.transaction(async (tx) => {
        await tx
            .update(albums)
            .set({ title: name, titleKey: key, imageUrl })
            .where(and(eq(albums.id, id), generalAlbum));
        // Solo las canciones generales; las copias de otros usuarios conservan el nombre que tenían.
        await tx.update(songs).set({ album: name }).where(and(eq(songs.albumId, id), generalSong));
    });
    return { ok: true, value: { id } };
}

export async function deleteAlbum(id: string): Promise<Done> {
    const db = getDb();
    const [withSongs] = await db
        .select({ total: count() })
        .from(songs)
        .where(and(eq(songs.albumId, id), generalSong));
    if (withSongs && withSongs.total > 0) {
        return fail(`Tiene ${withSongs.total} canciones asociadas; cámbialas de álbum antes de eliminarlo`);
    }
    await db.delete(albums).where(and(eq(albums.id, id), generalAlbum));
    return { ok: true, value: { id } };
}

// ---------- Estilos ----------

export async function createGenre(fields: CatalogFields): Promise<Done> {
    const checked = checkFields(fields.name, '');
    if (!checked.ok) return checked;
    const { name, key } = checked.value;
    const db = getDb();

    const [dupe] = await db.select({ id: genres.id }).from(genres).where(eq(genres.nameKey, key)).limit(1);
    if (dupe) return fail('Ya existe un estilo con ese nombre');

    const [row] = await db.insert(genres).values({ name, nameKey: key }).returning({ id: genres.id });
    return row ? { ok: true, value: { id: row.id } } : fail('No se pudo crear el estilo');
}

export async function updateGenre(id: string, fields: CatalogFields): Promise<Done> {
    const checked = checkFields(fields.name, '');
    if (!checked.ok) return checked;
    const { name, key } = checked.value;
    const db = getDb();

    const [dupe] = await db.select({ id: genres.id }).from(genres).where(eq(genres.nameKey, key)).limit(1);
    if (dupe && dupe.id !== id) return fail('Ya existe un estilo con ese nombre');

    await db.update(genres).set({ name, nameKey: key }).where(eq(genres.id, id));
    return { ok: true, value: { id } };
}

/** Un estilo se puede borrar aunque esté en uso: solo se quita de las canciones. */
export async function deleteGenre(id: string): Promise<Done> {
    await getDb().delete(genres).where(eq(genres.id, id));
    return { ok: true, value: { id } };
}