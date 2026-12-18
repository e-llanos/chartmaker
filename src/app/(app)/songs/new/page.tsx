import { Suspense } from 'react';
import type { Metadata } from 'next';
import { createScopeFor } from '@/domain/auth/song-access';
import NewSongClient from '@/features/songs/components/NewSongClient';
import SongsBreadcrumbs from '@/features/songs/components/SongsBreadcrumbs';
import { requireUser } from '@/server/auth/guard';

export const metadata: Metadata = { title: 'Nueva canción' };

interface PageProps {
    searchParams: Promise<{ scope?: string | string[] }>;
}

export default function NewSongPage({ searchParams }: PageProps) {
    return (
        <Suspense fallback={null}>
            <NewSongGate searchParams={searchParams} />
        </Suspense>
    );
}

async function NewSongGate({ searchParams }: PageProps) {
    const { scope: raw } = await searchParams;
    const requested = Array.isArray(raw) ? raw[0] : raw;
    const user = await requireUser(requested === 'mine' ? '/songs/new?scope=mine' : '/songs/new');

    // Quien no administra la biblioteca general crea siempre en la suya.
    const scope = createScopeFor(user.role, requested);
    const crumbs =
        scope === 'mine'
            ? [
                { label: 'Canciones', href: '/songs' },
                { label: 'Mis canciones', href: '/songs?view=mine' },
                { label: 'Nueva canción' },
            ]
            : [{ label: 'Canciones', href: '/songs' }, { label: 'Nueva canción' }];

    return (
        <>
            <SongsBreadcrumbs items={crumbs} />
            <NewSongClient scope={scope} />
        </>
    );
}