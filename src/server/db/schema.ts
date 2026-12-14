import { randomUUID } from 'node:crypto';
import { sql } from 'drizzle-orm';
import {
    boolean,
    check,
    index,
    integer,
    jsonb,
    pgTable,
    primaryKey,
    smallint,
    text,
    timestamp,
    unique,
    uniqueIndex,
    type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import type { Chart } from '@/domain/chart/types';
import { user } from './auth-schema';

export * from './auth-schema';

const uuid = () => text('id').primaryKey().$defaultFn(() => randomUUID());
const created = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const updated = () => timestamp('updated_at', { withTimezone: true }).notNull().defaultNow();

/** Un registro tiene un solo dueño: una persona o un equipo. Sin ninguno es de la biblioteca general. */
const oneOwner = (name: string, userCol: AnyPgColumn, teamCol: AnyPgColumn) =>
    check(name, sql`not (${userCol} is not null and ${teamCol} is not null)`);

// ============================================================================
// Equipos
// ============================================================================

export const teams = pgTable(
    'teams',
    {
        id: uuid(),
        name: text('name').notNull(),
        /** Propietario actual. No se puede borrar al usuario sin transferir antes el equipo. */
        ownerId: text('owner_id').notNull().references(() => user.id, { onDelete: 'restrict' }),
        createdAt: created(),
        updatedAt: updated(),
    },
    (t) => [index('teams_owner_idx').on(t.ownerId)],
);

/** Integrantes del equipo. El propietario no es un rol de aquí: es `teams.owner_id`. */
export const teamMembers = pgTable(
    'team_members',
    {
        teamId: text('team_id').notNull().references(() => teams.id, { onDelete: 'cascade' }),
        userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
        role: text('role').notNull().default('member'),
        joinedAt: timestamp('joined_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        primaryKey({ columns: [t.teamId, t.userId] }),
        index('team_members_user_idx').on(t.userId),
        check('team_members_role_check', sql`${t.role} in ('leader', 'editor', 'member')`),
    ],
);

export const teamInvitations = pgTable(
    'team_invitations',
    {
        id: uuid(),
        teamId: text('team_id').notNull().references(() => teams.id, { onDelete: 'cascade' }),
        email: text('email').notNull(),
        role: text('role').notNull().default('member'),
        /** Enlace de un solo uso. */
        token: text('token').notNull().unique(),
        invitedBy: text('invited_by').references(() => user.id, { onDelete: 'set null' }),
        status: text('status').notNull().default('pending'),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        createdAt: created(),
    },
    (t) => [
        index('team_invitations_team_idx').on(t.teamId),
        index('team_invitations_email_idx').on(t.email),
        check('team_invitations_role_check', sql`${t.role} in ('leader', 'editor', 'member')`),
        check('team_invitations_status_check', sql`${t.status} in ('pending', 'accepted', 'revoked')`),
    ],
);

// ============================================================================
// Catálogo: grupos, álbumes y estilos
// ============================================================================

export const artists = pgTable(
    'artists',
    {
        id: uuid(),
        name: text('name').notNull(),
        /** Nombre sin tildes ni mayúsculas: dos escrituras del mismo grupo comparten esta clave. */
        nameKey: text('name_key').notNull(),
        imageUrl: text('image_url'),
        /** Ambos NULL = biblioteca general (solo la administran los administradores). */
        ownerUserId: text('owner_user_id').references(() => user.id, { onDelete: 'cascade' }),
        ownerTeamId: text('owner_team_id').references(() => teams.id, { onDelete: 'restrict' }),
        createdAt: created(),
    },
    (t) => [
        // El mismo nombre puede existir en la biblioteca general y en el espacio de cada persona o equipo.
        unique('artists_scope_name_key').on(t.nameKey, t.ownerUserId, t.ownerTeamId).nullsNotDistinct(),
        index('artists_owner_user_idx').on(t.ownerUserId),
        index('artists_owner_team_idx').on(t.ownerTeamId),
        oneOwner('artists_one_owner', t.ownerUserId, t.ownerTeamId),
    ],
);

export const albums = pgTable(
    'albums',
    {
        id: uuid(),
        title: text('title').notNull(),
        titleKey: text('title_key').notNull(),
        artistId: text('artist_id').references(() => artists.id, { onDelete: 'set null' }),
        /** Portada del álbum; si falta, se usa la de una de sus canciones. */
        imageUrl: text('image_url'),
        ownerUserId: text('owner_user_id').references(() => user.id, { onDelete: 'cascade' }),
        ownerTeamId: text('owner_team_id').references(() => teams.id, { onDelete: 'restrict' }),
        createdAt: created(),
    },
    (t) => [
        // Un mismo título puede existir en grupos distintos y en espacios distintos; sin grupo, no se repite.
        unique('albums_scope_artist_title_key')
            .on(t.artistId, t.titleKey, t.ownerUserId, t.ownerTeamId)
            .nullsNotDistinct(),
        index('albums_owner_user_idx').on(t.ownerUserId),
        index('albums_owner_team_idx').on(t.ownerTeamId),
        oneOwner('albums_one_owner', t.ownerUserId, t.ownerTeamId),
    ],
);

/** Estilos musicales: solo generales, los gestionan los administradores. */
export const genres = pgTable('genres', {
    id: uuid(),
    name: text('name').notNull(),
    nameKey: text('name_key').notNull().unique(),
    createdAt: created(),
});

// ============================================================================
// Canciones
// ============================================================================

/**
 * La ficha de la canción: qué es, a quién pertenece y de dónde viene.
 * El cifrado vive en `song_versions`. Una bifurcación copia la ficha y la versión.
 */
export const songs = pgTable(
    'songs',
    {
        /** Texto y no uuid: las canciones antiguas pueden tener ids como "1". Las nuevas son UUID. */
        id: uuid(),
        title: text('title').notNull(),
        /** Copia del nombre del grupo y del álbum: no cambia si después se renombra o elimina el registro. */
        artist: text('artist').notNull().default(''),
        album: text('album').notNull().default(''),
        imageUrl: text('image_url'),
        artistId: text('artist_id').references(() => artists.id, { onDelete: 'set null' }),
        albumId: text('album_id').references(() => albums.id, { onDelete: 'set null' }),
        /** Ambos NULL = biblioteca general. */
        ownerUserId: text('owner_user_id').references(() => user.id, { onDelete: 'cascade' }),
        ownerTeamId: text('owner_team_id').references(() => teams.id, { onDelete: 'restrict' }),
        /** Quién la creó; se conserva aunque el dueño sea un equipo o la biblioteca general. */
        createdBy: text('created_by').references(() => user.id, { onDelete: 'set null' }),
        forkedFromSongId: text('forked_from_song_id').references((): AnyPgColumn => songs.id, {
            onDelete: 'set null',
        }),
        createdAt: created(),
        updatedAt: updated(),
    },
    (t) => [
        index('songs_updated_at_idx').on(t.updatedAt.desc()),
        index('songs_artist_id_idx').on(t.artistId),
        index('songs_album_id_idx').on(t.albumId),
        index('songs_owner_user_idx').on(t.ownerUserId),
        index('songs_owner_team_idx').on(t.ownerTeamId),
        index('songs_forked_from_idx').on(t.forkedFromSongId),
        oneOwner('songs_one_owner', t.ownerUserId, t.ownerTeamId),
    ],
);

/** Cada arreglo o cifrado de una canción. La versión por defecto es la que se muestra primero. */
export const songVersions = pgTable(
    'song_versions',
    {
        id: uuid(),
        songId: text('song_id').notNull().references(() => songs.id, { onDelete: 'cascade' }),
        label: text('label').notNull().default('Original'),
        isDefault: boolean('is_default').notNull().default(false),
        /** Versión del formato del chart guardado (ver domain/song/migrate.ts). */
        schemaVersion: smallint('schema_version').notNull().default(2),
        key: text('key').notNull(),
        tempo: smallint('tempo').notNull(),
        /** Compás: "4/4", "6/8"… */
        compas: text('compas').notNull(),
        /** El cifrado en texto (formato ChordPro). */
        body: text('body').notNull().default(''),
        /** El chart completo. Se lee y se escribe entero, por eso va en un solo JSONB. */
        chart: jsonb('chart').$type<Chart>(),
        createdBy: text('created_by').references(() => user.id, { onDelete: 'set null' }),
        createdAt: created(),
        updatedAt: updated(),
    },
    (t) => [
        index('song_versions_song_idx').on(t.songId),
        // Una sola versión por defecto por canción.
        uniqueIndex('song_versions_one_default_idx').on(t.songId).where(sql`${t.isDefault}`),
    ],
);

/** Estilos de cada canción (una canción puede tener varios). */
export const songGenres = pgTable(
    'song_genres',
    {
        songId: text('song_id').notNull().references(() => songs.id, { onDelete: 'cascade' }),
        genreId: text('genre_id').notNull().references(() => genres.id, { onDelete: 'cascade' }),
    },
    (t) => [primaryKey({ columns: [t.songId, t.genreId] }), index('song_genres_genre_idx').on(t.genreId)],
);

/** Canciones guardadas por cada usuario (el corazón de la biblioteca). */
export const songFavorites = pgTable(
    'song_favorites',
    {
        userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
        songId: text('song_id').notNull().references(() => songs.id, { onDelete: 'cascade' }),
        createdAt: created(),
    },
    (t) => [primaryKey({ columns: [t.userId, t.songId] }), index('song_favorites_song_idx').on(t.songId)],
);

// ============================================================================
// Recursos de equipo: archivos, eventos y repertorios
// ============================================================================

export const teamFiles = pgTable(
    'team_files',
    {
        id: uuid(),
        teamId: text('team_id').notNull().references(() => teams.id, { onDelete: 'cascade' }),
        /** Canción a la que se adjunta, si aplica. */
        songId: text('song_id').references(() => songs.id, { onDelete: 'set null' }),
        name: text('name').notNull(),
        /** Ruta del archivo en el almacenamiento (Supabase Storage u otro). El archivo no va en la base. */
        storageKey: text('storage_key').notNull(),
        mime: text('mime').notNull().default('application/octet-stream'),
        size: integer('size').notNull().default(0),
        uploadedBy: text('uploaded_by').references(() => user.id, { onDelete: 'set null' }),
        createdAt: created(),
    },
    (t) => [index('team_files_team_idx').on(t.teamId), index('team_files_song_idx').on(t.songId)],
);

export const events = pgTable(
    'events',
    {
        id: uuid(),
        teamId: text('team_id').notNull().references(() => teams.id, { onDelete: 'cascade' }),
        title: text('title').notNull(),
        startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
        location: text('location').notNull().default(''),
        notes: text('notes').notNull().default(''),
        createdBy: text('created_by').references(() => user.id, { onDelete: 'set null' }),
        createdAt: created(),
        updatedAt: updated(),
    },
    (t) => [index('events_team_starts_idx').on(t.teamId, t.startsAt)],
);

export const eventAttendance = pgTable(
    'event_attendance',
    {
        eventId: text('event_id').notNull().references(() => events.id, { onDelete: 'cascade' }),
        userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
        status: text('status').notNull().default('pending'),
        respondedAt: timestamp('responded_at', { withTimezone: true }),
    },
    (t) => [
        primaryKey({ columns: [t.eventId, t.userId] }),
        index('event_attendance_user_idx').on(t.userId),
        check('event_attendance_status_check', sql`${t.status} in ('pending', 'confirmed', 'declined')`),
    ],
);

export const setlists = pgTable(
    'setlists',
    {
        id: uuid(),
        teamId: text('team_id').notNull().references(() => teams.id, { onDelete: 'cascade' }),
        /** Evento al que corresponde, si es el repertorio de uno. */
        eventId: text('event_id').references(() => events.id, { onDelete: 'set null' }),
        name: text('name').notNull(),
        createdBy: text('created_by').references(() => user.id, { onDelete: 'set null' }),
        createdAt: created(),
        updatedAt: updated(),
    },
    (t) => [index('setlists_team_idx').on(t.teamId), index('setlists_event_idx').on(t.eventId)],
);

export const setlistItems = pgTable(
    'setlist_items',
    {
        setlistId: text('setlist_id').notNull().references(() => setlists.id, { onDelete: 'cascade' }),
        position: integer('position').notNull(),
        songId: text('song_id').notNull().references(() => songs.id, { onDelete: 'cascade' }),
        /** Tonalidad para ese día, sin modificar la canción. */
        keyOverride: text('key_override'),
        notes: text('notes').notNull().default(''),
    },
    (t) => [primaryKey({ columns: [t.setlistId, t.position] }), index('setlist_items_song_idx').on(t.songId)],
);

export type SongRow = typeof songs.$inferSelect;
export type NewSongRow = typeof songs.$inferInsert;
export type SongVersionRow = typeof songVersions.$inferSelect;
export type NewSongVersionRow = typeof songVersions.$inferInsert;