'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
    { href: '/admin', label: 'Resumen' },
    { href: '/admin/users', label: 'Usuarios' },
    { href: '/admin/artists', label: 'Grupos' },
    { href: '/admin/albums', label: 'Álbumes' },
    { href: '/admin/genres', label: 'Estilos' },
] as const;

/** El resumen solo está activo en /admin; las demás, en su ruta y sus subrutas. */
const isActive = (pathname: string, href: string): boolean =>
    href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(`${href}/`);

export default function AdminNav() {
    const pathname = usePathname();
    return (
        <nav className="admin-nav" aria-label="Administración">
            {LINKS.map((link) => (
                <Link
                    key={link.href}
                    href={link.href}
                    className="chip"
                    aria-current={isActive(pathname, link.href) ? 'page' : undefined}
                >
                    {link.label}
                </Link>
            ))}
        </nav>
    );
}