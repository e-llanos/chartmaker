'use client';

import { useMemo, useRef, useState } from 'react';
import { nextLabel, type SectionType } from '@/domain/sections/section-types';
import { getSectionRepeat, setSectionRepeat } from '@/domain/chordsheet/section-text';
import { normalizeChord } from '@/domain/music/notation/engine';
import { DEFAULT_SONG_INPUT } from '@/domain/song/constants';
import type { SongInput } from '@/domain/song/types';
import { countSections } from '@/domain/chordsheet/section-text';
import EditorLayout from '@/shared/editor/EditorLayout';
import ChordSheetToolbar from '@/features/chordsheet/components/ChordSheetToolbar';
import ChordSheetViewer from '@/features/chordsheet/components/ChordSheetViewer';

export type ChordSheetData = SongInput;

interface ChordSheetEditorProps {
    initial?: Partial<ChordSheetData>;
    onChange?: (data: ChordSheetData) => void;
    /** Mostrar los datos básicos en las herramientas (true al crear una canción). */
    showSongData?: boolean;
}

export default function ChordSheetEditor({ initial = {}, onChange, showSongData = true }: ChordSheetEditorProps) {
    const [data, setData] = useState<ChordSheetData>({ ...DEFAULT_SONG_INPUT, ...initial });
    const ref = useRef<HTMLTextAreaElement>(null);
    const [caret, setCaret] = useState<number>(0);
    const repeat = useMemo(() => getSectionRepeat(data.body, caret), [data.body, caret]);

    function syncCaret() {
        const el = ref.current;
        if (el) setCaret(el.selectionStart);
    }

    function changeRepeat(n: number) {
        const el = ref.current;
        if (!el) return;
        const result = setSectionRepeat(data.body, el.selectionStart, n);
        if (!result) return;
        commit({ body: result.body });
        requestAnimationFrame(() => {
            el.focus();
            el.setSelectionRange(result.caret, result.caret);
            setCaret(result.caret);
        });
    }

    function commit(next: Partial<ChordSheetData>) {
        const d: ChordSheetData = { ...data, ...next };
        setData(d);
        onChange?.(d);
    }

    /** Inserta texto en el cursor y deja el cursor `cursorAt` caracteres adentro. */
    function insertAtCursor(text: string, cursorAt: number = text.length) {
        const el = ref.current;
        if (!el) return;
        const start = el.selectionStart;
        const end = el.selectionEnd;
        commit({ body: data.body.slice(0, start) + text + data.body.slice(end) });
        requestAnimationFrame(() => {
            el.focus();
            el.setSelectionRange(start + cursorAt, start + cursorAt);
        });
    }

    function addSections(types: SectionType[]) {
        if (!types.length) return;
        const counts = countSections(data.body);
        const blocks = types.map((type) => {
            const count = counts[type] ?? 0;
            counts[type] = count + 1; // las que se añaden juntas también se numeran entre sí
            const open = `{start_of_${type}: ${nextLabel(type, count)}}\n`;
            return { open, text: `${open}\n{end_of_${type}}\n` };
        });

        const prefix = data.body.trim() ? `${data.body.replace(/\s*$/, '')}\n\n` : '';
        commit({ body: prefix + blocks.map((b) => b.text).join('\n') });
        requestAnimationFrame(() => {
            const el = ref.current;
            if (!el) return;
            el.focus();
            // el cursor queda dentro de la primera sección añadida
            const pos = prefix.length + blocks[0].open.length;
            el.setSelectionRange(pos, pos);
        });
    }

    const tools = (
        <ChordSheetToolbar
            data={data}
            showSongData={showSongData}
            onFieldChange={(field, value) => commit({ [field]: value } as Partial<ChordSheetData>)}
            onAddSections={addSections}
            onInsertChord={(c) => insertAtCursor(`[${normalizeChord(c)}]`)}
            onInsertNote={() => insertAtCursor('{comment: }', '{comment: '.length)}
            repeat={repeat}
            onRepeatChange={changeRepeat}
        />
    );

    const main = (
        <div className="tool-group grow">
            <h3>Texto del cifrado</h3>
            <textarea
                ref={ref}
                className="chordpro-input"
                value={data.body}
                onChange={(e) => commit({ body: e.target.value })}
                spellCheck={false}
                placeholder={'Agrega una sección y escribe la letra.\nPon el acorde antes de la sílaba: [Am]Primera [C]línea'}
                onSelect={syncCaret}
                onKeyUp={syncCaret}
                onClick={syncCaret}
            />
        </div>
    );

    return (
        <EditorLayout
            tools={tools}
            main={main}
            preview={<ChordSheetViewer chordProText={data.body} originalKey={data.key} title={data.title} meta={data} />}
        />
    );
}