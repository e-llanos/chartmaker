'use server';

import { revalidatePath } from 'next/cache';
import type { CatalogFields } from '@/features/admin/types';
import { authorizeAction } from '@/server/auth/guard';
import {
    createAlbum, createArtist, createGenre,
    deleteAlbum, deleteArtist, deleteGenre,
    updateAlbum, updateArtist, updateGenre,
} from '@/server/catalog/manage';
import type { ActionResult, Result } from '@/validation/result';

/** Comprueba el permiso, ejecuta la operación y refresca las pantallas que muestran el catálogo. */
async function run(path: string, op: () => Promise<Result<unknown>>): Promise<ActionResult> {
    const auth = await authorizeAction('catalog:manage');
    if (!auth.ok) return auth;
    const result = await op();
    if (!result.ok) return result;
    revalidatePath(path);
    revalidatePath('/songs', 'layout');
    return { ok: true };
}

export const createArtistAction = async (f: CatalogFields) => run('/admin/artists', () => createArtist(f));
export const updateArtistAction = async (id: string, f: CatalogFields) => run('/admin/artists', () => updateArtist(id, f));
export const deleteArtistAction = async (id: string) => run('/admin/artists', () => deleteArtist(id));

export const createAlbumAction = async (f: CatalogFields) => run('/admin/albums', () => createAlbum(f));
export const updateAlbumAction = async (id: string, f: CatalogFields) => run('/admin/albums', () => updateAlbum(id, f));
export const deleteAlbumAction = async (id: string) => run('/admin/albums', () => deleteAlbum(id));

export const createGenreAction = async (f: CatalogFields) => run('/admin/genres', () => createGenre(f));
export const updateGenreAction = async (id: string, f: CatalogFields) => run('/admin/genres', () => updateGenre(id, f));
export const deleteGenreAction = async (id: string) => run('/admin/genres', () => deleteGenre(id));