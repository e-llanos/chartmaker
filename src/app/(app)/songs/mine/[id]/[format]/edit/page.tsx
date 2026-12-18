import { Suspense } from 'react';
import EditorLoader, { type EditorParams } from '@/app/(app)/songs/[id]/editor-loader';

/** /songs/mine/:id/chart/edit. Un formato desconocido muestra la página de no encontrada. */
export default function EditMySongFormatPage({ params }: Pick<EditorParams, 'params'>) {
    return (
        <Suspense fallback={<p>Cargando editor…</p>}>
            <EditorLoader params={params} scope="mine" />
        </Suspense>
    );
}