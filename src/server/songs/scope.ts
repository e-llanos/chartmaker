import 'server-only';

import type { SongScope } from '@/config/routes';
import type { getSongOwner } from '@/server/auth/song-access';

type SongOwner = NonNullable<Awaited<ReturnType<typeof getSongOwner>>>;

/** Bajo qué ruta debe verse la canción: las personales en /songs/mine, el resto en /songs. */
export function songScopeOf(owner: SongOwner): SongScope {
    // Personal: tiene dueño de usuario y no pertenece a un equipo. General: sin dueño. Equipo: por ahora, ruta general.
    return owner.ownerUserId && !owner.ownerTeamId ? 'mine' : 'general';
}