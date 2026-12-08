import { FUNCTION_LABELS, type ChordInfo, type DiatonicChord } from '@/domain/music/theory/chords';
import { formatChordSymbol, formatNote, type NameStyle } from '@/domain/music/core';

interface ChordRowProps {
    label: string;
    info: ChordInfo | null;
    style: NameStyle;
}

/** Un acorde del grado: cifrado, número romano y notas. */
function ChordRow({ label, info, style }: ChordRowProps) {
    return (
        <div>
            <dt>{label}</dt>
            {info ? (
                <dd>
                    <strong>{formatChordSymbol(info.symbol, style)}</strong>
                    <span className="th-dim"> {info.roman}</span>
                    <span className="th-dia-notes th-dim">{info.notes.map((n) => formatNote(n, style)).join(' – ')}</span>
                </dd>
            ) : (
                <dd className="th-dim">—</dd>
            )}
        </div>
    );
}

interface DiatonicTableProps {
    chords: DiatonicChord[];
    style: NameStyle;
}

/** Acordes de cada grado: tríada y cuatríada, con su número romano y su función. */
export default function DiatonicTable({ chords, style }: DiatonicTableProps) {
    return (
        <div className="th-degrees th-dia-grid" role="list" aria-label="Acordes de cada grado">
            {chords.map((c) => (
                <article
                    key={c.degree}
                    role="listitem"
                    className={`th-degree${c.fn ? ` fn-${c.fn}` : ''}`}
                >
                    <header>
                        <strong className="th-degree-note">{c.degree}</strong>
                        {c.fn ? (
                            <span className={`th-chip fn-${c.fn}`}>{FUNCTION_LABELS[c.fn]}</span>
                        ) : (
                            <span className="th-dim">—</span>
                        )}
                    </header>
                    <dl className="th-dia-rows">
                        <ChordRow label="Tríada" info={c.triad} style={style} />
                        <ChordRow label="Con séptima" info={c.seventh} style={style} />
                    </dl>
                </article>
            ))}
        </div>
    );
}