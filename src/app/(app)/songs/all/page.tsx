import type { Metadata } from 'next';
import LibraryPage, { type LibraryRouteProps } from '../_components/LibraryPage';

export const metadata: Metadata = { title: 'Todas las canciones' };

export default function AllSongsPage({ searchParams }: LibraryRouteProps) {
    return <LibraryPage searchParams={searchParams} view="all" />;
}