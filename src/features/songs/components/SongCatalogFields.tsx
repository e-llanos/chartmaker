'use client';

import GenrePicker from './GenrePicker';
import SuggestInput from './SuggestInput';

interface SongCatalogFieldsProps {
    artist: string;
    album: string;
    genres: string[];
    onArtistChange: (value: string) => void;
    onAlbumChange: (value: string) => void;
    onGenresChange: (value: string[]) => void;
}

export default function SongCatalogFields({
    artist, album, genres, onArtistChange, onAlbumChange, onGenresChange,
}: SongCatalogFieldsProps) {
    return (
        <>
            <SuggestInput
                kind="artist"
                label="Grupo o artista"
                value={artist}
                onValueChange={onArtistChange}
                onPick={onArtistChange}
            />
            <SuggestInput
                kind="album"
                label="Álbum"
                artistName={artist}
                value={album}
                onValueChange={onAlbumChange}
                onPick={onAlbumChange}
            />
            <GenrePicker value={genres} onChange={onGenresChange} />
        </>
    );
}