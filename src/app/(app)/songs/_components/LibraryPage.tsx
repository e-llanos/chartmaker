import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { can } from '@/domain/auth/roles';
import { libraryPath, parseSongQuery, type LibraryView as LibraryViewName, type RawParams } from '@/domain/song/query';
import { requireUser } from '@/server/auth/guard';
import LibraryView, { LIBRARY_DEFAULTS } from './LibraryView';

export interface LibraryRouteProps {
    searchParams: Promise<RawParams>;
}

interface LibraryPageProps extends LibraryRouteProps {
    view: Exclude<LibraryViewName, 'home'>;
}

export default function LibraryPage(props: LibraryPageProps) {
    return (
        <Suspense fallback={<div className="songs-skeleton" aria-hidden="true" />}>
            <LibraryContent {...props} />
        </Suspense>
    );
}

async function LibraryContent({ searchParams, view }: LibraryPageProps) {
    const raw = await searchParams;
    // Sin sesión lleva al login y vuelve aquí.
    const user = await requireUser(libraryPath(view));
    // "Todas las canciones" es de gestión: quien no puede gestionar no ve que existe.
    if (view === 'all' && !(can(user.role, 'song:create') || can(user.role, 'song:update'))) notFound();

    return <LibraryView query={parseSongQuery(raw, LIBRARY_DEFAULTS, view)} user={user} />;
}