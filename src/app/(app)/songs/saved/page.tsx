import type { Metadata } from 'next';
import LibraryPage, { type LibraryRouteProps } from '../_components/LibraryPage';

export const metadata: Metadata = { title: 'Canciones guardadas' };

export default function SavedSongsPage({ searchParams }: LibraryRouteProps) {
    return <LibraryPage searchParams={searchParams} view="saved" />;
}