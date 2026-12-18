import { can, type Permission, type Role } from './roles';

export type MemberRole = 'leader' | 'editor' | 'member';
/** El propietario no es un rol de `team_members`: es `teams.owner_id`. */
export type TeamRole = MemberRole | 'owner';

export const toMemberRole = (value: unknown): MemberRole =>
    value === 'leader' || value === 'editor' ? value : 'member';

export interface SongOwner {
    ownerUserId: string | null;
    ownerTeamId: string | null;
}

/** Quién actúa: su rol de plataforma y su rol en cada equipo (por id de equipo). */
export interface Actor {
    id: string;
    role: Role;
    teams: Readonly<Record<string, TeamRole>>;
}

export type SongAction = 'view' | 'edit' | 'delete' | 'export' | 'fork';
export type SongScope = 'general' | 'personal' | 'team';

export function songScope(owner: SongOwner): SongScope {
    if (owner.ownerTeamId) return 'team';
    if (owner.ownerUserId) return 'personal';
    return 'general';
}

/** Biblioteca general: lo que exige cada acción a nivel de plataforma. */
const GENERAL_PERMISSION: Record<'edit' | 'delete' | 'export', Permission> = {
    edit: 'song:update',
    delete: 'song:delete',
    export: 'song:export',
};

/** Canciones de un equipo: qué roles del equipo pueden cada acción. */
const TEAM_ALLOWED: Record<SongAction, readonly TeamRole[]> = {
    view: ['owner', 'leader', 'editor', 'member'],
    edit: ['owner', 'leader', 'editor'],
    delete: ['owner', 'leader'],
    export: ['owner', 'leader', 'editor', 'member'],
    fork: ['owner', 'leader', 'editor', 'member'],
};

/**
 * Regla central de acceso a una canción.
 * - General: todos la ven; la administra quien tenga los permisos `song:*` (hoy, el administrador).
 * - Personal: solo su dueño (ni siquiera un administrador ve las canciones privadas de otros).
 * - De equipo: según el rol dentro del equipo.
 * `actor` null es un visitante sin sesión.
 */
export function canSong(action: SongAction, actor: Actor | null, owner: SongOwner): boolean {
    switch (songScope(owner)) {
        case 'general':
            if (action === 'view') return true;
            if (!actor) return false;
            if (action === 'fork') return true;
            return can(actor.role, GENERAL_PERMISSION[action]);
        case 'personal':
            if (!actor || actor.id !== owner.ownerUserId) return false;
            return action !== 'fork'; // bifurcar la propia no tiene sentido
        case 'team': {
            const role: TeamRole | undefined = actor && owner.ownerTeamId ? actor.teams[owner.ownerTeamId] : undefined;
            return role !== undefined && TEAM_ALLOWED[action].includes(role);
        }
    }
}

export const canViewSong = (actor: Actor | null, owner: SongOwner) => canSong('view', actor, owner);
export const canEditSong = (actor: Actor | null, owner: SongOwner) => canSong('edit', actor, owner);
export const canDeleteSong = (actor: Actor | null, owner: SongOwner) => canSong('delete', actor, owner);
export const canExportSong = (actor: Actor | null, owner: SongOwner) => canSong('export', actor, owner);
export const canForkSong = (actor: Actor | null, owner: SongOwner) => canSong('fork', actor, owner);

/** Tope de canciones personales por usuario (cuida el espacio de la base de datos). */
export const MAX_PERSONAL_SONGS = 300;

export type CreateScope = 'general' | 'mine';

/**
 * Dónde queda una canción nueva. Solo quien puede crear en la biblioteca general (el administrador)
 * lo hace allí, y solo si no pidió expresamente la suya. Los demás siempre crean en la suya.
 */
export function createScopeFor(role: Role, requested: unknown): CreateScope {
    return can(role, 'song:create') && requested !== 'mine' ? 'general' : 'mine';
}