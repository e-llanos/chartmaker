import type { Token } from '@/domain/chordsheet/parse-sections';
import type { ViewMode } from '@/domain/chordsheet/view-mode';
import ChordText from '@/shared/viewer/ChordText';

interface ChordLineProps {
    tokens: Token[];
    mapChord: (chord: string) => string;
    mode?: ViewMode;
}

/** Un trozo de letra con, opcionalmente, el acorde que cae sobre su inicio. */
interface Piece {
    chord?: string | null;
    text: string;
}

/**
 * Agrupa los tokens en palabras: una palabra termina donde la letra tiene un espacio.
 * Así la línea solo puede bajar entre palabras y cada acorde se queda sobre su sílaba,
 * incluso cuando el acorde cae en medio de una palabra.
 */
function toWords(tokens: Token[]): Piece[][] {
    const words: Piece[][] = [[]];
    for (const t of tokens) {
        const parts = t.text.match(/\S+\s*|\s+/g) ?? [''];
        parts.forEach((text, i) => {
            words[words.length - 1].push({ chord: i === 0 ? t.chord : undefined, text });
            // sin letra (solo acorde) o con espacio al final: ahí se puede cortar la línea
            if (text === '' || /\s$/.test(text)) words.push([]);
        });
    }
    return words.filter((w) => w.length > 0);
}

/** Una línea del cifrado: cada acorde queda sobre el texto que le sigue. */
export default function ChordLine({ tokens, mapChord, mode = 'full' }: ChordLineProps) {
    const hasChords = tokens.some((t) => t.chord);
    const lyric = tokens.map((t) => t.text).join('');
    const hasLyrics = lyric.trim() !== '';

    if (mode === 'lyrics') {
        if (!hasLyrics) return null;
        return (
            <div className="chord-line lyrics-only">
                <span className="ly">{lyric}</span>
            </div>
        );
    }

    if (mode === 'chords') {
        if (!hasChords) return null;
        return (
            <div className="chord-line chords-only">
                {tokens.map((t, i) =>
                    t.chord ? (
                        <span className="tk" key={i}>
                            <span className="ch"><ChordText chord={mapChord(t.chord)} /></span>
                        </span>
                    ) : null
                )}
            </div>
        );
    }

    const onlyChords = hasChords && !hasLyrics;
    return (
        <div className={`chord-line${onlyChords ? ' chords-only' : ''}`}>
            {toWords(tokens).map((word, wi) => (
                <span className="wd" key={wi}>
                    {word.map((p, pi) => (
                        <span className="tk" key={pi}>
                            {hasChords && (
                                <span className="ch">{p.chord ? <ChordText chord={mapChord(p.chord)} /> : '\u00A0'}</span>
                            )}
                            {!onlyChords && <span className="ly">{p.text}</span>}
                        </span>
                    ))}
                </span>
            ))}
        </div>
    );
}