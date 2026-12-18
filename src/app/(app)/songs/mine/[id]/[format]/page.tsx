import SongPageContent, { type SongRouteProps } from '../../../_components/SongPageContent';

/** /songs/mine/:id/chart. */
export default function MySongFormatPage({ params }: SongRouteProps) {
    return <SongPageContent params={params} scope="mine" />;
}