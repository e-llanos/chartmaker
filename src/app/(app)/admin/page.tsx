import { Suspense } from 'react';
import type { Metadata } from 'next';
import AdminCard from '@/features/admin/components/AdminCard';
import AdminNav from '@/features/admin/components/AdminNav';
import { getAdminStats } from '@/server/admin/stats';
import { authorizePage } from '@/server/auth/guard';
import Forbidden from '@/shared/ui/Forbidden';

export const metadata: Metadata = { title: 'Administración' };

export default function AdminPage() {
    return (
        <main className="page-container">
            <h1>Administración</h1>
            <AdminNav />
            <Suspense fallback={<p>Cargando…</p>}>
                <AdminOverview />
            </Suspense>
        </main>
    );
}

async function AdminOverview() {
    const me = await authorizePage('admin:access', '/admin');
    if (!me) return <Forbidden />;
    const stats = await getAdminStats();

    return (
        <div className="admin-sections">
            <section>
                <h2>Personas</h2>
                <div className="admin-grid">
                    <AdminCard
                        href="/admin/users"
                        title="Usuarios y roles"
                        value={stats.users}
                        text={`Administradores: ${stats.admins}. Cambia el rol de cada persona.`}
                    />
                </div>
            </section>

            <section>
                <h2>Catálogo musical</h2>
                <div className="admin-grid">
                    <AdminCard
                        href="/admin/artists"
                        title="Grupos"
                        value={stats.artists}
                        text="Crea, renombra o elimina grupos y artistas."
                    />
                    <AdminCard
                        href="/admin/albums"
                        title="Álbumes"
                        value={stats.albums}
                        text="Gestiona los álbumes y a qué grupo pertenecen."
                    />
                    <AdminCard
                        href="/admin/genres"
                        title="Estilos"
                        value={stats.genres}
                        text="Los estilos musicales que se asignan a las canciones."
                    />
                </div>
            </section>
        </div>
    );
}