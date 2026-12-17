import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { requireUser } from '@/server/auth/guard';

export const metadata: Metadata = { title: 'Ajustes' };

export default function SettingsPage() {
    return (
        <main className="page-container">
            <h1>Ajustes</h1>
            <Suspense fallback={<p>Cargando…</p>}>
                <SettingsContent />
            </Suspense>
        </main>
    );
}

async function SettingsContent() {
    await requireUser('/settings');
    return (
        <div className="settings-list">
            <Link href="/profile" className="settings-card">
                <strong>Perfil</strong>
                <span>Tu cuenta, tu rol y cerrar sesión.</span>
            </Link>
        </div>
    );
}