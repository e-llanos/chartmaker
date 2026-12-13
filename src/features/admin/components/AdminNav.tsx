'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
    { href: '/admin/users', label: 'Usuarios' },
    { href: '/admin/artists', label: 'Grupos' },
    { href: '/admin/albums', label: 'Álbumes' },
    { href: '/admin/genres', label: 'Estilos' },
] as const;

export default function AdminNav() {
    const pathname = usePathname();
    return (
        <nav className="admin-nav" aria-label="Administración">
            {LINKS.map((link) => (
                <Link
                    key={link.href}
                    href={link.href}
                    className="chip"
                    aria-current={pathname.startsWith(link.href) ? 'page' : undefined}
                >
                    {link.label}
                </Link>
            ))}
        </nav>
    );
}