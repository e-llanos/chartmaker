import { cookies } from 'next/headers';
import { Suspense } from 'react';
import TheoryWorkspace from '@/features/theory/components/TheoryWorkspace';
import type { TheoryView } from '@/features/theory/tabs';
import ViewSkeleton from '@/shared/ui/ViewSkeleton';

interface TheoryPageContentProps {
    resolveView: () => Promise<TheoryView>;
}

export default function TheoryPageContent({ resolveView }: TheoryPageContentProps) {
    return (
        <main className="theory-page">
            <Suspense fallback={<div className="page-container"><ViewSkeleton /></div>}>
                <TheoryLoader resolveView={resolveView} />
            </Suspense>
        </main>
    );
}

async function TheoryLoader({ resolveView }: TheoryPageContentProps) {
    const [view, store] = await Promise.all([resolveView(), cookies()]);
    return (
        <TheoryWorkspace
            initialView={view}
            initialOpen={store.get('th-side')?.value !== 'closed'}
        />
    );
}