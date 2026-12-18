import Link from 'next/link';
import { LuPlus, LuX } from 'react-icons/lu';
import { can } from '@/domain/auth/roles';
import { libraryPath, songsHref, songsParams, type SongQuery, type SortDefaults, type SongSort } from '@/domain/song/query';
import FilterMenu from '@/features/songs/components/FilterMenu';
import ImportSongButton from '@/features/songs/components/ImportSongButton';
import Pagination from '@/features/songs/components/Pagination';
import SearchBar from '@/features/songs/components/SearchBar';
import SongsBreadcrumbs from '@/features/songs/components/SongsBreadcrumbs';
import SongsTable from '@/features/songs/components/SongsTable';
import SortMenu from '@/features/songs/components/SortMenu';
import type { CurrentUser } from '@/server/auth/session';
import { getAlbumInfo, getArtistName, searchSongs } from '@/server/songs/catalog';
import { toggleFavoriteAction } from '../actions';

export const LIBRARY_DEFAULTS: SortDefaults = { sort: 'title' };
const LIBRARY_SORTS: readonly SongSort[] = ['created', 'recent', 'title', 'artist'];

export default async function LibraryView({ query, user }: { query: SongQuery; user: CurrentUser }) {
    const [page, artistName, albumInfo] = await Promise.all([
        searchSongs(query, { userId: user.id, includeLyrics: true }),
        query.artist ? getArtistName(query.artist) : Promise.resolve(null),
        query.album ? getAlbumInfo(query.album) : Promise.resolve(null),
    ]);

    const isMine = query.view === 'mine';
    const isSaved = query.view === 'saved';
    // En Mis canciones cualquier usuario crea e importa; en las demás vistas, solo quien gestiona la biblioteca.
    const canCreate = isMine || can(user.role, 'song:create');
    const newHref = isMine ? '/songs/new?scope=mine' : '/songs/new';
    const title = isMine ? 'Mis canciones' : isSaved ? 'Canciones guardadas' : 'Todas las canciones';
    const filtered = Boolean(query.q || query.key || query.withChart || query.artist || query.album);
    const keep = Object.fromEntries(songsParams({ ...query, q: '' }, {}, LIBRARY_DEFAULTS));
    // "Relevancia" solo tiene sentido cuando hay una búsqueda.
    const sorts = query.q ? (['relevance', ...LIBRARY_SORTS] as const) : LIBRARY_SORTS;

    return (
        <>
            <SongsBreadcrumbs items={[{ label: 'Canciones', href: '/songs' }, { label: title }]} />

            <header className="lib-head">
                <h1>
                    {title} <span className="count-badge">{page.total}</span>
                </h1>
                {canCreate && (
                    <div className="lib-actions">
                        <ImportSongButton scope={isMine ? 'mine' : undefined} />
                        <Link href={newHref} className="primary-btn">
                            <LuPlus size={16} aria-hidden="true" /> Nueva canción
                        </Link>
                    </div>
                )}
            </header>

            <div className="lib-panel">
                <div className="lib-toolbar">
                    <div className="lib-search-row">
                        <SearchBar variant="compact" placeholder="Buscar por título o artista" defaultValue={query.q} keep={keep} action={libraryPath(query.view)} />
                        <FilterMenu query={query} defaults={LIBRARY_DEFAULTS} />
                    </div>
                    <div className="lib-tools">
                        <SortMenu query={query} defaults={LIBRARY_DEFAULTS} sorts={sorts} />
                    </div>
                </div>

                {(artistName || albumInfo) && (
                    <div className="active-filters">
                        {artistName && (
                            <Link href={songsHref(query, { artist: '' }, LIBRARY_DEFAULTS)} className="filter-chip" title="Quitar el filtro">
                                Artista: {artistName} <LuX size={14} aria-hidden="true" />
                            </Link>
                        )}
                        {albumInfo && (
                            <Link href={songsHref(query, { album: '' }, LIBRARY_DEFAULTS)} className="filter-chip" title="Quitar el filtro">
                                Álbum: {albumInfo.title} <LuX size={14} aria-hidden="true" />
                            </Link>
                        )}
                    </div>
                )}

                {page.items.length === 0 ? (
                    <div className="lib-empty">
                        {filtered ? (
                            <>
                                <h2>Sin resultados</h2>
                                <p>Ninguna canción coincide con la búsqueda o los filtros.</p>
                                <Link
                                    href={songsHref(query, { q: '', key: '', withChart: false, artist: '', album: '' }, LIBRARY_DEFAULTS)}
                                    className="primary-btn"
                                >
                                    Quitar filtros
                                </Link>
                            </>
                        ) : isMine ? (
                            <>
                                <h2>Aún no tienes canciones</h2>
                                <p>
                                    Crea una desde cero, importa un archivo .chartmaker o abre una canción de la biblioteca y
                                    pulsa «Crear mi versión».
                                </p>
                                <Link href="/songs/new?scope=mine" className="primary-btn">Nueva canción</Link>
                            </>
                        ) : isSaved ? (
                            <>
                                <h2>Aún no guardaste canciones</h2>
                                <p>Pulsa el corazón de una canción para tenerla aquí.</p>
                            </>
                        ) : (
                            <>
                                <h2>Todavía no hay canciones</h2>
                                <p>{canCreate ? 'Crea la primera o importa un archivo .chartmaker.' : 'Cuando se añadan, aparecerán aquí.'}</p>
                                {canCreate && <Link href={newHref} className="primary-btn">Nueva canción</Link>}
                            </>
                        )}
                    </div>
                ) : (
                    <>
                        <SongsTable songs={page.items} favoriteAction={toggleFavoriteAction} />
                        <Pagination
                            page={page.page}
                            pageCount={page.pageCount}
                            hrefFor={(p) => songsHref(query, { page: p }, LIBRARY_DEFAULTS)}
                        />
                    </>
                )}
            </div>
        </>
    );
}