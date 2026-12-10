import { Suspense } from 'react';
import type { Metadata } from 'next';
import AdminNav from '@/features/admin/components/AdminNav';
import CatalogManager from '@/features/admin/components/CatalogManager';
import { authorizePage } from '@/server/auth/guard';
import { listArtistRows } from '@/server/catalog/manage';
import Forbidden from '@/shared/ui/Forbidden';
import { createArtistAction, deleteArtistAction, updateArtistAction } from '../catalog-actions';

export const metadata: Metadata = { title: 'Grupos' };

export default function AdminArtistsPage() {
    return (
        <main className="page-container">
            <h1>Grupos musicales</h1>
            <AdminNav />
            <Suspense fallback={<p>Cargando grupos…</p>}>
                <ArtistsContent />
            </Suspense>
        </main>
    );
}

async function ArtistsContent() {
    const me = await authorizePage('catalog:manage', '/admin/artists');
    if (!me) return <Forbidden />;
    const rows = await listArtistRows();

    return (
        <CatalogManager
            singular="grupo"
            nameLabel="Nombre"
            rows={rows}
            withImage
            actions={{ create: createArtistAction, update: updateArtistAction, remove: deleteArtistAction }}
        />
    );
}