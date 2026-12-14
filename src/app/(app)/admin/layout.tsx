import { Suspense, type ReactNode } from 'react';
import { authorizePage } from '@/server/auth/guard';
import Forbidden from '@/shared/ui/Forbidden';

/** Comprueba el permiso antes de mostrar cualquier página de /admin. */
async function AdminGuard({ children }: { children: ReactNode }) {
    const user = await authorizePage('admin:access', '/admin');
    if (!user) return <Forbidden />;
    return <>{children}</>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
    return (
        <Suspense fallback={null}>
            <AdminGuard>{children}</AdminGuard>
        </Suspense>
    );
}