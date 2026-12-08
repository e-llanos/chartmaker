import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Suspense } from 'react';
import TheoryWorkspace from '@/features/theory/components/TheoryWorkspace';
import { parseTheoryView } from '@/features/theory/tabs';
import ViewSkeleton from '@/shared/ui/ViewSkeleton';

export const metadata: Metadata = { title: 'Teoría musical' };

interface TheoryPageProps {
    searchParams: Promise<{ v?: string | string[]; tab?: string | string[]; section?: string | string[] }>;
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
    const [params, store] = await Promise.all([searchParams, cookies()]);
    return (
        <TheoryWorkspace
            initialView={parseTheoryView(params)}
            initialOpen={store.get('th-side')?.value !== 'closed'}
        />
    );
}