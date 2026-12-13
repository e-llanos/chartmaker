import { cleanName, nameKey } from '@/domain/song/names';
import type { Database } from './client';
import { albums, artists, genres } from './schema';

/** Dónde vive un registro: ambos NULL es la biblioteca general. */
export interface Scope {
    ownerUserId: string | null;
    ownerTeamId: string | null;
}

export const GENERAL: Scope = { ownerUserId: null, ownerTeamId: null };

/** Devuelve el id del grupo con ese nombre (sin importar tildes ni mayúsculas), creándolo si no existe. */
export async function resolveArtist(db: Database, name: string, scope: Scope = GENERAL): Promise<string | null> {
    const clean = cleanName(name);
    if (!clean) return null;
    const key = nameKey(clean);
    const [row] = await db
        .insert(artists)
        .values({ name: clean, nameKey: key, ...scope })
        // Si ya existe se conserva la primera escritura; la actualización sin cambios solo sirve para obtener el id.
        .onConflictDoUpdate({
            target: [artists.nameKey, artists.ownerUserId, artists.ownerTeamId],
            set: { nameKey: key },
        })
        .returning({ id: artists.id });
    return row?.id ?? null;
}

/** Igual que `resolveArtist`, para un álbum de ese grupo (o sin grupo). */
export async function resolveAlbum(
    db: Database,
    title: string,
    artistId: string | null,
    scope: Scope = GENERAL,
): Promise<string | null> {
    const clean = cleanName(title);
    if (!clean) return null;
    const key = nameKey(clean);
    const [row] = await db
        .insert(albums)
        .values({ title: clean, titleKey: key, artistId, ...scope })
        .onConflictDoUpdate({
            target: [albums.artistId, albums.titleKey, albums.ownerUserId, albums.ownerTeamId],
            set: { titleKey: key },
        })
        .returning({ id: albums.id });
    return row?.id ?? null;
}

/** Devuelve el id del estilo con ese nombre (sin importar tildes ni mayúsculas), creándolo si no existe. */
export async function resolveGenre(db: Database, name: string): Promise<string | null> {
    const clean = cleanName(name);
    if (!clean) return null;
    const key = nameKey(clean);
    const [row] = await db
        .insert(genres)
        .values({ name: clean, nameKey: key })
        .onConflictDoUpdate({ target: genres.nameKey, set: { nameKey: key } })
        .returning({ id: genres.id });
    return row?.id ?? null;
}