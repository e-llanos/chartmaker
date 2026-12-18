import SongPageContent, { type SongRouteProps } from '../../_components/SongPageContent';

/** /songs/:id/chart. Un formato desconocido muestra la página de no encontrada. */
export default function SongFormatPage({ params }: SongRouteProps) {
    return <SongPageContent params={params} scope="general" />;
}