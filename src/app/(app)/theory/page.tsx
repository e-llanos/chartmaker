import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { DEFAULT_VIEW, legacyTheoryView, theoryPath } from '@/features/theory/tabs';
import TheoryPageContent from './_components/TheoryPageContent';

export const metadata: Metadata = { title: 'Teoría musical' };

interface TheoryPageProps {
    searchParams: Promise<{ v?: string | string[]; tab?: string | string[]; section?: string | string[] }>;
}

export default function TheoryPage({ searchParams }: TheoryPageProps) {
    return (
        <TheoryPageContent
            resolveView={async () => {
                // Enlaces antiguos (?v=, ?tab=, ?section=): pasan a su ruta.
                const legacy = legacyTheoryView(await searchParams);
                if (legacy) redirect(theoryPath(legacy));
                return DEFAULT_VIEW;
            }}
        />
    );
}