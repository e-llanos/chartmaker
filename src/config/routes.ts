/**
 * Formatos (vistas) de una canción. El orden es el de las pestañas y el primero es el principal.
 * Para añadir un formato: agrégalo aquí y registra su definición en features/songs/formats.tsx.
 */
export const SONG_VIEWS = ['cifrado', 'chart'] as const;

export type SongView = (typeof SONG_VIEWS)[number];

/** Formato principal: su ruta no lleva sufijo (/songs/:id y /songs/:id/edit). */
export const DEFAULT_VIEW: SongView = 'cifrado';

export const isSongView = (value: unknown): value is SongView =>
    typeof value === 'string' && (SONG_VIEWS as readonly string[]).includes(value);

/** Vistas que ya no existen y a cuál equivalen: las URLs antiguas siguen funcionando. */
const LEGACY_VIEWS: Record<string, SongView> = { advanced: 'chart' };

/** Lee `?view=` con tolerancia: cualquier valor desconocido es el formato principal. */
export function parseView(value: unknown): SongView {
    const v = Array.isArray(value) ? value[0] : value;
    if (isSongView(v)) return v;
    return (typeof v === 'string' && LEGACY_VIEWS[v]) || DEFAULT_VIEW;
}

/**
 * Dónde vive una canción en las URLs:
 * - general: /songs/:id (biblioteca general)
 * - mine: /songs/mine/:id (canciones propias de la persona)
 */
export type SongScope = 'general' | 'mine';

/** Ámbito de URL de una canción según si es personal. */
export const songScope = (personal: boolean): SongScope => (personal ? 'mine' : 'general');

export const songBasePath = (id: string, scope: SongScope = 'general'): string =>
    scope === 'mine' ? `/songs/mine/${id}` : `/songs/${id}`;

export const songPath = (id: string, view: SongView, scope: SongScope = 'general'): string =>
    view === DEFAULT_VIEW ? songBasePath(id, scope) : `${songBasePath(id, scope)}/${view}`;

export const songEditPath = (id: string, view: SongView, scope: SongScope = 'general'): string =>
    view === DEFAULT_VIEW ? `${songBasePath(id, scope)}/edit` : `${songBasePath(id, scope)}/${view}/edit`;

export const LOGIN_PATH = '/login';

export const loginPath = (next?: string): string =>
    next ? `${LOGIN_PATH}?next=${encodeURIComponent(next)}` : LOGIN_PATH;

/** Solo rutas internas: evita que el login redirija a otro sitio. */
export function safeNext(value: unknown, fallback = '/'): string {
    return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\')
        ? value
        : fallback;
}

export const VIEW_LABELS: Record<SongView, string> = {
    cifrado: 'Cifrado',
    chart: 'Chart',
};