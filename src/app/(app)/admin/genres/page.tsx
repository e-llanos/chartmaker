import { Suspense } from 'react';
import type { Metadata } from 'next';
import AdminNav from '@/features/admin/components/AdminNav';
import CatalogManager from '@/features/admin/components/CatalogManager';
import { authorizePage } from '@/server/auth/guard';
import { listGenreRows } from '@/server/catalog/manage';
import Forbidden from '@/shared/ui/Forbidden';
import { createGenreAction, deleteGenreAction, updateGenreAction } from '../catalog-actions';

export const metadata: Metadata = { title: 'Estilos' };

export default function AdminGenresPage() {
    return (
        <main className="page-container">
            <h1>Estilos musicales</h1>
            <AdminNav />
            <Suspense fallback={<p>Cargando estilos…</p>}>
                <GenresContent />
            </Suspense>
        </main>
    );
}

async function GenresContent() {
    const me = await authorizePage('catalog:manage', '/admin/genres');
    if (!me) return <Forbidden />;
    const rows = await listGenreRows();

    return (
        <CatalogManager
            singular="estilo"
            nameLabel="Nombre"
            rows={rows}
            removeNote="Se quitará de las canciones que lo usan."
            actions={{ create: createGenreAction, update: updateGenreAction, remove: deleteGenreAction }}
        />
    );
}