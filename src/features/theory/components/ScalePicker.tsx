'use client';

import OptionPicker from './OptionPicker';
import { SCALE_PICKER_GROUPS } from './pickerGroups';
import { ScaleIcon } from './TheoryIcons';

interface ScalePickerProps {
    value: string;
    onChange: (scaleId: string) => void;
    label?: string;
}

/** Selector de escalas: el desplegable común con buscador y las escalas agrupadas, con su fórmula. */
export default function ScalePicker({ value, onChange, label = 'Escala' }: ScalePickerProps) {
    return (
        <OptionPicker
            label={label}
            icon={<ScaleIcon />}
            value={value}
            onChange={onChange}
            groups={SCALE_PICKER_GROUPS}
            searchable
        />
    );
}