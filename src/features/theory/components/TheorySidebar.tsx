'use client';

import type { IconType } from 'react-icons';
import { LuCompass, LuHash, LuLayers, LuMusic, LuTrendingUp } from 'react-icons/lu';
import { THEORY_GROUPS, THEORY_VIEWS, type TheoryGroup, type TheoryView } from '../tabs';

const GROUP_ICONS: Record<TheoryGroup, IconType> = {
    foundations: LuMusic,
    scales: LuTrendingUp,
    chords: LuLayers,
    harmony: LuCompass,
    reference: LuHash,
    tools: LuMusic,
};

/** En Herramientas cada entrada usa el icono del tema que trabaja. */
const VIEW_ICONS: Partial<Record<TheoryView, IconType>> = {
    'scale-explorer': LuTrendingUp,
    'chord-builder': LuLayers,
    'notes-instrument': LuMusic,
};

interface TheorySidebarProps {
    view: TheoryView;
    onSelect: (view: TheoryView) => void;
}

/** Todo el material de teoría y las herramientas, agrupado en un solo panel. */
export default function TheorySidebar({ view, onSelect }: TheorySidebarProps) {
    return (
        <nav id="th-side" className="th-side" aria-label="Secciones de teoría">
            <h2>Teoría</h2>

            {THEORY_GROUPS.map((g) => (
                <div key={g.id} className="th-side-group">
                    <p className="th-side-label">{g.label}</p>
                    {THEORY_VIEWS.filter((v) => v.group === g.id).map((v) => {
                        const Icon = VIEW_ICONS[v.id] ?? GROUP_ICONS[g.id];
                        return (
                            <button
                                key={v.id}
                                type="button"
                                className="th-side-link"
                                aria-current={view === v.id ? 'page' : undefined}
                                onClick={() => onSelect(v.id)}
                            >
                                <Icon size={16} aria-hidden="true" />
                                <span>{v.label}</span>
                            </button>
                        );
                    })}
                </div>
            ))}
        </nav>
    );
}