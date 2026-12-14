export const ROLES = ['admin', 'user'] as const;
export type Role = (typeof ROLES)[number];

/** Rol de quien se registra por primera vez. */
export const DEFAULT_ROLE: Role = 'user';

export const ROLE_LABELS: Record<Role, string> = {
    admin: 'Administrador',
    user: 'Usuario',
};

export const isRole = (value: unknown): value is Role =>
    typeof value === 'string' && (ROLES as readonly string[]).includes(value);

/**
 * Solo 'admin' es administrador. Cualquier otro valor (ausente, desconocido o de los roles
 * antiguos 'leader' y 'musician') cuenta como usuario, así que un dato raro nunca da más permisos.
 */
export const toRole = (value: unknown): Role => (value === 'admin' ? 'admin' : 'user');

export type Permission =
    | 'admin:access'
    | 'song:create'
    | 'song:update'
    | 'song:delete'
    | 'song:export'
    | 'user:manage'
    | 'catalog:manage';

/**
 * Qué puede hacer cada rol de la plataforma. Los permisos `song:*` son sobre la biblioteca
 * general. Para una canción concreta (personal o de un equipo) se usa `canSong`, que mira
 * quién es el dueño. Para cambiar una regla, edita esta tabla.
 */
const PERMISSIONS: Record<Role, readonly Permission[]> = {
    admin: ['admin:access', 'song:create', 'song:update', 'song:delete', 'song:export', 'user:manage', 'catalog:manage'],
    user: [],
};

export function can(role: Role | null | undefined, permission: Permission): boolean {
    return role ? PERMISSIONS[role].includes(permission) : false;
}