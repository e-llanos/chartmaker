import type { Metadata } from 'next';
import LibraryPage, { type LibraryRouteProps } from '../_components/LibraryPage';

export const metadata: Metadata = { title: 'Mis canciones' };

export default function MySongsPage({ searchParams }: LibraryRouteProps) {
    return <LibraryPage searchParams={searchParams} view="mine" />;
}