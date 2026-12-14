import 'server-only';

import { eq } from 'drizzle-orm';
import { cache } from 'react';
import {
    canSong,
    toMemberRole,
    type Actor,
    type SongAction,
    type SongOwner,
    type TeamRole,
} from '@/domain/auth/song-access';
import { getDb } from '@/server/db/client';
import { songs, teamMembers, teams } from '@/server/db/schema';
import { getCurrentUser, type CurrentUser } from './session';

/** Dueño de una canción (null si no existe). Una sola consulta por petición. */
export const getSongOwner = cache(async (songId: string): Promise<SongOwner | null> => {
    const [row] = await getDb()
        .select({ ownerUserId: songs.ownerUserId, ownerTeamId: songs.ownerTeamId })
        .from(songs)
        .where(eq(songs.id, songId))
        .limit(1);
    return row ?? null;
});

/** Rol de la persona en cada uno de sus equipos; si es propietaria de un equipo, 'owner' manda. */
const loadTeamRoles = cache(async (userId: string): Promise<Record<string, TeamRole>> => {
    const db = getDb();
    const [owned, member] = await Promise.all([
        db.select({ id: teams.id }).from(teams).where(eq(teams.ownerId, userId)),
        db.select({ teamId: teamMembers.teamId, role: teamMembers.role }).from(teamMembers).where(eq(teamMembers.userId, userId)),
    ]);
    const result: Record<string, TeamRole> = {};
    for (const m of member) result[m.teamId] = toMemberRole(m.role);
    for (const t of owned) result[t.id] = 'owner';
    return result;
});

export async function getActor(user: CurrentUser): Promise<Actor> {
    return { id: user.id, role: user.role, teams: await loadTeamRoles(user.id) };
}

export type SongAccess =
    | { ok: true; user: CurrentUser; actor: Actor; owner: SongOwner }
    | { ok: false; error: string; status: 401 | 403 | 404 };

/**
 * Para Server Actions y rutas de la API que cambian una canción concreta.
 * 401 sin sesión, 404 si no existe o no puede ni verla (no se revela que existe), 403 si la ve pero no puede.
 */
export async function authorizeSong(action: Exclude<SongAction, 'view'>, songId: string): Promise<SongAccess> {
    const user = await getCurrentUser();
    if (!user) return { ok: false, error: 'Inicia sesión para continuar', status: 401 };

    const owner = await getSongOwner(songId);
    if (!owner) return { ok: false, error: 'Canción no encontrada', status: 404 };

    const actor = await getActor(user);
    if (!canSong('view', actor, owner)) return { ok: false, error: 'Canción no encontrada', status: 404 };
    if (!canSong(action, actor, owner)) return { ok: false, error: 'No tienes permiso para esta acción', status: 403 };
    return { ok: true, user, actor, owner };
}

/** ¿La persona de esta petición (con o sin sesión) puede ver la canción? */
export async function canViewSongById(songId: string): Promise<boolean> {
    const [user, owner] = await Promise.all([getCurrentUser(), getSongOwner(songId)]);
    if (!owner) return false;
    return canSong('view', user ? await getActor(user) : null, owner);
}