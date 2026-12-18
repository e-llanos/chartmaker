import SongPageContent, { type SongPageProps } from '../../_components/SongPageContent';

export default function MySongPage({ params, searchParams }: Omit<SongPageProps, 'scope'>) {
    return <SongPageContent params={params} searchParams={searchParams} scope="mine" />;
}