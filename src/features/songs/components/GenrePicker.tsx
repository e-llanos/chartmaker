'use client';

import { useEffect, useState } from 'react';
import { listGenresAction } from '@/app/(app)/songs/actions';
import { nameKey } from '@/domain/song/names';

interface GenrePickerProps {
    value: string[];
    onChange: (value: string[]) => void;
}

/** Selector de varios estilos: se muestran todos los existentes y se marcan los de la canción. */
export default function GenrePicker({ value, onChange }: GenrePickerProps) {
    const [names, setNames] = useState<string[] | null>(null);

    useEffect(() => {
        let live = true;
        listGenresAction().then((list) => {
            if (live) setNames(list);
        });
        return () => {
            live = false;
        };
    }, []);

    const known = names ?? [];
    // Un estilo de la canción que ya no está en la lista (se eliminó) sigue visible para poder quitarlo.
    const extras = value.filter((v) => !known.some((n) => nameKey(n) === nameKey(v)));
    const options = [...known, ...extras];
    const isOn = (name: string) => value.some((v) => nameKey(v) === nameKey(name));

    function toggle(name: string) {
        onChange(isOn(name) ? value.filter((v) => nameKey(v) !== nameKey(name)) : [...value, name]);
    }

    return (
        <div className="tool-field genre-picker">
            <span className="tool-label" id="genre-picker-label">Estilos</span>
            {names === null ? (
                <p className="genre-picker-note">Cargando estilos…</p>
            ) : options.length === 0 ? (
                <p className="genre-picker-note">
                    Aún no hay estilos. Un administrador puede crearlos en Administración → Estilos.
                </p>
            ) : (
                <div className="genre-options" role="group" aria-labelledby="genre-picker-label">
                    {options.map((name) => (
                        <button
                            key={name}
                            type="button"
                            className="genre-option"
                            aria-pressed={isOn(name)}
                            onClick={() => toggle(name)}
                        >
                            {name}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}