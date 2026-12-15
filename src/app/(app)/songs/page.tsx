import { Suspense } from 'react';
import type { Metadata } from 'next';
import { parseSongQuery, type RawParams } from '@/domain/song/query';
import { can } from '@/domain/auth/roles';
import { getCurrentUser } from '@/server/auth/session';
import CatalogView, { CATALOG_DEFAULTS } from './_components/CatalogView';
import LibraryView, { LIBRARY_DEFAULTS } from './_components/LibraryView';

export const metadata: Metadata = {
    title: 'Canciones',
    description: 'Revisa las canciones disponibles.',
}

interface PageProps {
    searchParams: Promise<RawParams>;
}

export default function SongsPage({ searchParams }: PageProps) {
    return (
        <Suspense fallback={<div className="songs-skeleton" aria-hidden="true" />}>
            <SongsContent searchParams={searchParams} />
        </Suspense>
    );
}

/**
 * Todos ven el catálogo. Con sesión, "saved" muestra la biblioteca personal;
 * "all" (gestión) solo la ven quienes pueden crear o editar canciones.
 */
async function SongsContent({ searchParams }: PageProps) {
    const [raw, user] = await Promise.all([searchParams, getCurrentUser()]);
    const library = parseSongQuery(raw, LIBRARY_DEFAULTS);
    if (user) {
        const canManage = can(user.role, 'song:create') || can(user.role, 'song:update');
        const allowed = library.view === 'saved' || library.view === 'mine' || (library.view === 'all' && canManage);
        if (allowed) return <LibraryView query={library} user={user} />;
    }
    return <CatalogView query={parseSongQuery(raw, CATALOG_DEFAULTS)} user={user} />;
}