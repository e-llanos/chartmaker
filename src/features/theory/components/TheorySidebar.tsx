'use client';

import type { IconType } from 'react-icons';
import { LuCompass, LuHash, LuLayers, LuMusic, LuTrendingUp } from 'react-icons/lu';
import { SCALES_SECTIONS, THEORY_TABS, type ScalesSection, type TheoryTab } from '../tabs';

const ICONS: Record<TheoryTab, IconType> = {
    scales: LuTrendingUp,
    chords: LuLayers,
    harmony: LuCompass,
    notes: LuMusic,
    symbols: LuHash,
};

interface TheorySidebarProps {
    tab: TheoryTab;
    section: ScalesSection;
    onSelect: (tab: TheoryTab, section?: ScalesSection) => void;
}

/** Secciones de teoría, con las subsecciones de Escalas debajo. */
export default function TheorySidebar({ tab, section, onSelect }: TheorySidebarProps) {
    return (
        <nav id="th-side" className="th-side" aria-label="Secciones de teoría">
            <h2>Teoría</h2>

            <p className="th-side-label">Secciones</p>
            {THEORY_TABS.map((t) => {
                const Icon = ICONS[t.id];
                const hasSub = t.id === 'scales';
                return (
                    <div key={t.id} className="th-side-group">
                        <button
                            type="button"
                            className={`th-side-link${hasSub ? ' has-sub' : ''}`}
                            aria-current={tab === t.id ? (hasSub ? 'true' : 'page') : undefined}
                            onClick={() => onSelect(t.id)}
                        >
                            <Icon size={16} aria-hidden="true" />
                            <span>{t.label}</span>
                        </button>

                        {hasSub && (
                            <div className="th-side-sub">
                                {SCALES_SECTIONS.map((s) => (
                                    <button
                                        key={s.id}
                                        type="button"
                                        className="th-side-link is-sub"
                                        aria-current={tab === 'scales' && section === s.id ? 'page' : undefined}
                                        onClick={() => onSelect('scales', s.id)}
                                    >
                                        <span>{s.label}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                );
            })}
        </nav>
    );
}