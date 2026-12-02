import { tuningsFor, type FrettedInstrument } from '@/domain/music/instruments';
import { CHORD_GROUPS, CHORD_QUALITIES } from '@/domain/music/theory/chords';
import { SCALE_GROUPS, SCALES } from '@/domain/music/theory/scales';
import type { PickerGroup } from './OptionPicker';

export const CHORD_PICKER_GROUPS: PickerGroup[] = CHORD_GROUPS.map((g) => ({
    id: g.id,
    label: g.label,
    options: CHORD_QUALITIES.filter((q) => q.group === g.id).map((q) => ({
        value: q.id,
        label: q.name,
        hint: q.formula.join(' '),
    })),
}));

export const SCALE_PICKER_GROUPS: PickerGroup[] = SCALE_GROUPS.map((g) => ({
    id: g.id,
    label: g.label,
    options: SCALES.filter((s) => s.group === g.id).map((s) => ({
        value: s.id,
        label: s.name,
        hint: s.formula.join(' '),
    })),
}));

const tuningGroups = (instrument: FrettedInstrument): PickerGroup[] => [
    {
        id: instrument,
        label: 'Afinaciones',
        options: tuningsFor(instrument).map((t) => ({ value: t.id, label: t.label })),
    },
];

export const GUITAR_TUNING_GROUPS: PickerGroup[] = tuningGroups('guitar');
export const BASS_TUNING_GROUPS: PickerGroup[] = tuningGroups('bass');