import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Suspense } from 'react';
import TheoryWorkspace from '@/features/theory/components/TheoryWorkspace';
import { parseChordsSection, parseScalesSection, parseTheoryTab } from '@/features/theory/tabs';
import ViewSkeleton from '@/shared/ui/ViewSkeleton';

export const metadata: Metadata = { title: 'Teoría musical' };

interface TheoryPageProps {
    searchParams: Promise<{ tab?: string | string[]; section?: string | string[] }>;
}

export default function TheoryPage({ searchParams }: TheoryPageProps) {
    return (
        <main className="theory-page">
            <Suspense fallback={<div className="page-container"><ViewSkeleton /></div>}>
                <TheoryTabs searchParams={searchParams} />
            </Suspense>
        </main>
    );
}

async function TheoryTabs({ searchParams }: TheoryPageProps) {
    const [{ tab, section }, store] = await Promise.all([searchParams, cookies()]);
    return (
        <TheoryWorkspace
            initialTab={parseTheoryTab(tab)}
            initialSection={parseScalesSection(section)}
            initialChordsSection={parseChordsSection(section)}
            initialOpen={store.get('th-side')?.value !== 'closed'}
        />
    );
}