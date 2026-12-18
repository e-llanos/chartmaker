import Link from 'next/link';
import { LuFileText, LuLayoutGrid } from 'react-icons/lu';
import { songBasePath, songEditPath, type SongScope } from '@/config/routes';
import { albumHref, artistHref, type SongListItem } from '@/domain/song/query';
import { timeAgo } from '@/shared/ui/relative-time';
import FavoriteButton from './FavoriteButton';
import SongCover from './SongCover';

interface SongsTableProps {
    songs: SongListItem[];
    favoriteAction: (formData: FormData) => void | Promise<void>;
    /** Ruta a la que apuntan las filas. En "Mis canciones" es `mine`. */
    scope?: SongScope;
}

export default function SongsTable({ songs, favoriteAction, scope = 'general' }: SongsTableProps) {
    return (
        <div className="lib-table-wrap">
            <table className="lib-table">
                <thead>
                    <tr>
                        <th>Título</th>
                        <th className="col-artist">Artista</th>
                        <th className="col-album">Álbum</th>
                        <th className="col-key">Tonal.</th>
                        <th className="col-tempo">Tempo</th>
                        <th className="col-date">Modificada</th>
                        <th className="col-actions">Recursos</th>
                    </tr>
                </thead>
                <tbody>
                    {songs.map((song) => (
                        <tr key={song.id}>
                            <td>
                                <Link href={songBasePath(song.id, scope)} className="lib-title">
                                    <SongCover src={song.imageUrl} size={36} />
                                    <span className="lib-title-text">
                                        <span className="lib-title-name">{song.title}</span>
                                        {song.artist && <span className="lib-title-artist">{song.artist}</span>}
                                    </span>
                                </Link>
                            </td>
                            <td className="col-artist">
                                {song.artistId ? (
                                    <Link href={artistHref(song.artistId)} className="meta-link">{song.artist}</Link>
                                ) : (
                                    song.artist
                                )}
                            </td>
                            <td className="col-album">
                                {song.albumId ? (
                                    <Link href={albumHref(song.albumId)} className="meta-link">{song.album}</Link>
                                ) : (
                                    song.album
                                )}
                            </td>
                            <td className="col-key"><span className="key-chip">{song.key}</span></td>
                            <td className="col-tempo">{song.tempo}</td>
                            <td className="col-date">{timeAgo(song.updatedAt)}</td>
                            <td className="col-actions">
                                <span className="res-icons">
                                    <LuFileText size={18} title="Tiene cifrado" aria-label="Tiene cifrado" />
                                    <LuLayoutGrid
                                        size={18}
                                        className={song.hasChart ? undefined : 'is-off'}
                                        title={song.hasChart ? 'Tiene chart' : 'Sin chart'}
                                        aria-label={song.hasChart ? 'Tiene chart' : 'Sin chart'}
                                    />
                                </span>
                                <FavoriteButton songId={song.id} isFavorite={song.isFavorite} action={favoriteAction} />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}