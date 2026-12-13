/** Una fila de la lista de gestión (grupo, álbum o estilo). */
export interface CatalogRowData {
    id: string;
    name: string;
    /** Texto secundario: por ejemplo, el artista de un álbum. */
    detail?: string;
    imageUrl?: string;
    songs: number;
}

/** Campos del formulario de gestión; cada entidad usa los que le corresponden. */
export interface CatalogFields {
    name: string;
    imageUrl: string;
    /** Solo al crear un álbum. */
    artistId: string;
}