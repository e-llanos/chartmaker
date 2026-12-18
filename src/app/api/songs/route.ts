import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createScopeFor, MAX_PERSONAL_SONGS } from '@/domain/auth/song-access';
import { authorizeApi } from '@/server/auth/guard';
import { createSong, listSongs } from '@/server/songs';
import { countMine } from '@/server/songs/catalog';
import { parseSongInput } from '@/validation/song';

export async function GET() {
    return NextResponse.json(await listSongs());
}

export async function POST(req: Request) {
    const auth = await authorizeApi();
    if (!auth.ok) return auth.response;

    // El administrador crea en la biblioteca general, salvo que pida ?scope=mine. Los demás, siempre en la suya.
    const mine = createScopeFor(auth.user.role, new URL(req.url).searchParams.get('scope')) === 'mine';
    if (mine && (await countMine(auth.user.id)) >= MAX_PERSONAL_SONGS) {
        return NextResponse.json(
            { error: `Llegaste al límite de ${MAX_PERSONAL_SONGS} canciones personales` },
            { status: 409 },
        );
    }

    const body: unknown = await req.json().catch(() => null);
    const parsed = parseSongInput(body);
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

    const song = await createSong(
        parsed.value,
        auth.user.id,
        mine ? { ownerUserId: auth.user.id, ownerTeamId: null } : undefined,
    );
    revalidatePath('/songs', 'layout');
    return NextResponse.json(song, { status: 201 });
}