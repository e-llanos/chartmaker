import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { DEFAULT_VIEW, isTheoryView, theoryPath, THEORY_VIEWS, viewDef } from '@/features/theory/tabs';
import TheoryPageContent from '../_components/TheoryPageContent';

interface TheoryViewPageProps {
    params: Promise<{ view: string }>;
}

export function generateStaticParams() {
    return THEORY_VIEWS.map((v) => ({ view: v.id }));
}

export async function generateMetadata({ params }: TheoryViewPageProps): Promise<Metadata> {
    const { view } = await params;
    return { title: isTheoryView(view) ? `${viewDef(view).label} · Teoría` : 'Teoría musical' };
}

export default function TheoryViewPage({ params }: TheoryViewPageProps) {
    return (
        <TheoryPageContent
            resolveView={async () => {
                const { view } = await params;
                if (!isTheoryView(view)) notFound();
                // La vista principal vive en /theory, sin sufijo.
                if (view === DEFAULT_VIEW) redirect(theoryPath(DEFAULT_VIEW));
                return view;
            }}
        />
    );
}