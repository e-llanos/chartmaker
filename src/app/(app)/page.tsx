import Link from 'next/link';
import type { Metadata } from 'next';
import { APP_NAME } from '@/config/app';

export const metadata: Metadata = {
  title: 'Inicio',
  description: 'Elige nuestros recursos.',
}

const CARDS = [
  {
    href: '/songs',
    title: 'Canciones',
    description: 'Cada canción reúne su cifrado, su chart y su chart avanzado en un solo lugar.',
    color: 'var(--cm-accent)',
    icon: '♪',
  },
  {
    href: '/songs/new',
    title: 'Nueva canción',
    description: 'Escribe el cifrado, o importa un archivo .chartmaker, para empezar.',
    color: 'var(--cm-tension)',
    icon: '+',
  },
  {
    href: '/theory',
    title: 'Teoría',
    description: 'Escalas, acordes, armonía y la simbología de los charts, con una herramienta para construir cualquier escala.',
    color: 'var(--cm-rest)',
    icon: '♯',
  },
] as const;

export default function HomePage() {
  return (
    <main className="page-container">
      <section className="home-hero">
        <h1>{APP_NAME}</h1>
        <p>Elige qué quieres consultar o editar.</p>
      </section>

      <div className="home-cards">
        {CARDS.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="home-card"
            style={{ '--card-color': c.color } as React.CSSProperties}
          >
            <span className="home-card-icon" aria-hidden="true">{c.icon}</span>
            <h2>{c.title}</h2>
            <p>{c.description}</p>
            <span className="home-card-cta">Abrir →</span>
          </Link>
        ))}
      </div>
    </main>
  );
}