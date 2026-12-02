import type { CSSProperties } from 'react';

export interface LadderItem {
    key: string;
    /** Función de la nota en el acorde: Raíz, Tercera… */
    label: string;
    name: string;
    /** Semitonos por encima de la nota más grave. */
    rise: number;
    tone?: 'bass' | 'added';
}

/** Notas de un acorde como escalones: cada una más alta que la anterior, de la más grave a la más aguda. */
export default function NoteLadder({ items }: { items: LadderItem[] }) {
    return (
        <div className="th-ladder-wrap">
            <div
                className="th-ladder"
                role="img"
                aria-label={`De la nota más grave a la más aguda: ${items.map((i) => i.name).join(', ')}`}
            >
                {items.map((i) => (
                    <div
                        key={i.key}
                        className={`th-rung${i.tone ? ` ${i.tone}` : ''}`}
                        style={{ '--rise': i.rise } as CSSProperties}
                    >
                        <small>{i.label}</small>
                        <strong>{i.name}</strong>
                    </div>
                ))}
            </div>
            <p className="th-ladder-axis">
                <span>← Más grave</span>
                <span>Más agudo →</span>
            </p>
        </div>
    );
}