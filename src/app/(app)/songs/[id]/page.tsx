import SongPageContent, { type SongRouteProps } from '../_components/SongPageContent';

export default function SongPage({ params }: SongRouteProps) {
    return <SongPageContent params={params} scope="general" />;
}