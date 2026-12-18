export interface SongOwnerIds {
    ownerUserId: string | null;
    ownerTeamId: string | null;
}

/** ¿Es una canción personal? Tiene dueño usuario y no pertenece a un equipo ni a la biblioteca general. */
export function isPersonalSong(owner: SongOwnerIds): boolean {
    return Boolean(owner.ownerUserId) && !owner.ownerTeamId;
}