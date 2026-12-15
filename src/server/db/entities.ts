import { and, eq, isNull } from 'drizzle-orm';
import { cleanName, nameKey } from '@/domain/song/names';
import type { Database } from './client';
import { albums, artists, genres } from './schema';

/** Dónde vive un registro: ambos NULL es la biblioteca general. */
export interface Scope {
    ownerUserId: string | null;
    ownerTeamId: string | null;
}

export const GENERAL: Scope = { ownerUserId: null, ownerTeamId: null };

export const isGeneralScope = (scope: Scope): boolean => scope.ownerUserId === null && scope.ownerTeamId === null;

/**
 * Devuelve el id del grupo con ese nombre (sin importar tildes ni mayúsculas), creándolo si no existe.
 * Fuera de la biblioteca general, primero se reutiliza el grupo general del mismo nombre.
 */
export async function resolveArtist(db: Database, name: string, scope: Scope = GENERAL): Promise<string | null> {
    const clean = cleanName(name);
    if (!clean) return null;
    const key = nameKey(clean);

    if (!isGeneralScope(scope)) {
        const [general] = await db
            .select({ id: artists.id })
            .from(artists)
            .where(and(eq(artists.nameKey, key), isNull(artists.ownerUserId), isNull(artists.ownerTeamId)))
            .limit(1);
        if (general) return general.id;
    }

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

    if (!isGeneralScope(scope)) {
        const [general] = await db
            .select({ id: albums.id })
            .from(albums)
            .where(
                and(
                    eq(albums.titleKey, key),
                    artistId === null ? isNull(albums.artistId) : eq(albums.artistId, artistId),
                    isNull(albums.ownerUserId),
                    isNull(albums.ownerTeamId),
                ),
            )
            .limit(1);
        if (general) return general.id;
    }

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

/** Devuelve el id del estilo si existe; no lo crea. */
export async function findGenre(db: Database, name: string): Promise<string | null> {
    const clean = cleanName(name);
    if (!clean) return null;
    const [row] = await db.select({ id: genres.id }).from(genres).where(eq(genres.nameKey, nameKey(clean))).limit(1);
    return row?.id ?? null;
}