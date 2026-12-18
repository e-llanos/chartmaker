import 'server-only';

import { and, count, eq, isNull } from 'drizzle-orm';
import { getDb } from '@/server/db/client';
import { albums, artists, genres, user } from '@/server/db/schema';

export interface AdminStats {
    users: number;
    admins: number;
    artists: number;
    albums: number;
    genres: number;
}

/** Totales del panel: personas y catálogo de la biblioteca general (sin lo personal ni de equipos). */
export async function getAdminStats(): Promise<AdminStats> {
    const db = getDb();
    const [users, admins, artistTotal, albumTotal, genreTotal] = await Promise.all([
        db.select({ total: count() }).from(user),
        db.select({ total: count() }).from(user).where(eq(user.role, 'admin')),
        db
            .select({ total: count() })
            .from(artists)
            .where(and(isNull(artists.ownerUserId), isNull(artists.ownerTeamId))),
        db
            .select({ total: count() })
            .from(albums)
            .where(and(isNull(albums.ownerUserId), isNull(albums.ownerTeamId))),
        db.select({ total: count() }).from(genres),
    ]);

    return {
        users: users[0]?.total ?? 0,
        admins: admins[0]?.total ?? 0,
        artists: artistTotal[0]?.total ?? 0,
        albums: albumTotal[0]?.total ?? 0,
        genres: genreTotal[0]?.total ?? 0,
    };
}