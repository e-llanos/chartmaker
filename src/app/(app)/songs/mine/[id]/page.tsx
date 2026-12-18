import SongPageContent, { type SongRouteProps } from '../../_components/SongPageContent';

export default function MySongPage({ params }: SongRouteProps) {
    return <SongPageContent params={params} scope="mine" />;
}