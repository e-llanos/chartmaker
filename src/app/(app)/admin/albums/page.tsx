import { Suspense } from 'react';
import type { Metadata } from 'next';
import AdminNav from '@/features/admin/components/AdminNav';
import CatalogManager from '@/features/admin/components/CatalogManager';
import { authorizePage } from '@/server/auth/guard';
import { listAlbumRows, listArtistOptions } from '@/server/catalog/manage';
import Forbidden from '@/shared/ui/Forbidden';
import { createAlbumAction, deleteAlbumAction, updateAlbumAction } from '../catalog-actions';

export const metadata: Metadata = { title: 'Álbumes' };

export default function AdminAlbumsPage() {
    return (
        <main className="page-container">
            <h1>Álbumes</h1>
            <AdminNav />
            <Suspense fallback={<p>Cargando álbumes…</p>}>
                <AlbumsContent />
            </Suspense>
        </main>
    );
}

async function AlbumsContent() {
    const me = await authorizePage('catalog:manage', '/admin/albums');
    if (!me) return <Forbidden />;
    const [rows, artistOptions] = await Promise.all([listAlbumRows(), listArtistOptions()]);

    return (
        <CatalogManager
            singular="álbum"
            nameLabel="Título"
            rows={rows}
            withImage
            artistOptions={artistOptions}
            actions={{ create: createAlbumAction, update: updateAlbumAction, remove: deleteAlbumAction }}
        />
    );
}