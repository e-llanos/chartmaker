import 'server-only';

import { and, asc, eq, isNull, like } from 'drizzle-orm';
import { nameKey, type CatalogKind } from '@/domain/song/names';
import { getDb } from '@/server/db/client';
import { albums, artists, genres } from '@/server/db/schema';

const LIMIT = 8;

/** Solo los registros de la biblioteca general; los personales y de equipo se sumarán con sus pantallas. */
const generalArtists = and(isNull(artists.ownerUserId), isNull(artists.ownerTeamId));
const generalAlbums = and(isNull(albums.ownerUserId), isNull(albums.ownerTeamId));

/** Patrón "contiene", sin tildes ni mayúsculas y con los comodines del usuario escapados. */
const contains = (q: string): string => `%${nameKey(q).replace(/[\\%_]/g, '\\$&')}%`;

/** Nombres que coinciden con lo escrito. Los álbumes se limitan al grupo indicado, si hay uno. */
export async function searchCatalogNames(kind: CatalogKind, q: string, artistName = ''): Promise<string[]> {
    const db = getDb();
    const pattern = contains(q);

    if (kind === 'artist') {
        const rows = await db
            .select({ name: artists.name })
            .from(artists)
            .where(and(like(artists.nameKey, pattern), generalArtists))
            .orderBy(asc(artists.name))
            .limit(LIMIT);
        return rows.map((r) => r.name);
    }

    if (kind === 'genre') {
        const rows = await db
            .select({ name: genres.name })
            .from(genres)
            .where(like(genres.nameKey, pattern))
            .orderBy(asc(genres.name))
            .limit(LIMIT);
        return rows.map((r) => r.name);
    }

    const artistKey = nameKey(artistName);
    const rows = await db
        .select({ name: albums.title })
        .from(albums)
        .leftJoin(artists, eq(albums.artistId, artists.id))
        .where(and(like(albums.titleKey, pattern), generalAlbums, artistKey ? eq(artists.nameKey, artistKey) : undefined))
        .orderBy(asc(albums.title))
        .limit(LIMIT);
    return rows.map((r) => r.name);
}

/** Todos los estilos, para el selector del formulario de canción. */
export async function listGenreNames(): Promise<string[]> {
    const rows = await getDb().select({ name: genres.name }).from(genres).orderBy(asc(genres.name));
    return rows.map((r) => r.name);
}