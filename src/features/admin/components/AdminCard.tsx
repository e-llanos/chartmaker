import Link from 'next/link';

interface AdminCardProps {
    href: string;
    title: string;
    value: number;
    text: string;
}

/** Tarjeta del resumen: el total grande y un enlace a su gestión. */
export default function AdminCard({ href, title, value, text }: AdminCardProps) {
    return (
        <Link href={href} className="admin-card">
            <span className="admin-card-value">{value}</span>
            <strong>{title}</strong>
            <span className="admin-card-text">{text}</span>
        </Link>
    );
}