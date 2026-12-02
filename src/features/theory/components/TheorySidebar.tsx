'use client';

import type { IconType } from 'react-icons';
import { LuCompass, LuHash, LuLayers, LuMusic, LuTrendingUp } from 'react-icons/lu';
import {
    CHORDS_SECTIONS, SCALES_SECTIONS, THEORY_TABS,
    type ChordsSection, type ScalesSection, type TheoryTab,
} from '../tabs';

const ICONS: Record<TheoryTab, IconType> = {
    scales: LuTrendingUp,
    chords: LuLayers,
    harmony: LuCompass,
    notes: LuMusic,
    symbols: LuHash,
};

/** Las pestañas que tienen subsecciones debajo. */
const SUBSECTIONS: Partial<Record<TheoryTab, ReadonlyArray<{ id: string; label: string }>>> = {
    scales: SCALES_SECTIONS,
    chords: CHORDS_SECTIONS,
};

interface TheorySidebarProps {
    tab: TheoryTab;
    /** Sección activa de cada pestaña que las tiene. */
    sections: { scales: ScalesSection; chords: ChordsSection };
    onSelect: (tab: TheoryTab, section?: ScalesSection | ChordsSection) => void;
}

/** Secciones de teoría, con las subsecciones de Escalas y Acordes debajo. */
export default function TheorySidebar({ tab, sections, onSelect }: TheorySidebarProps) {
    return (
        <nav id="th-side" className="th-side" aria-label="Secciones de teoría">
            <h2>Teoría</h2>

            <p className="th-side-label">Secciones</p>
            {THEORY_TABS.map((t) => {
                const Icon = ICONS[t.id];
                const subs = SUBSECTIONS[t.id];
                const current = t.id === 'scales' ? sections.scales : t.id === 'chords' ? sections.chords : null;
                return (
                    <div key={t.id} className="th-side-group">
                        <button
                            type="button"
                            className={`th-side-link${subs ? ' has-sub' : ''}`}
                            aria-current={tab === t.id ? (subs ? 'true' : 'page') : undefined}
                            onClick={() => onSelect(t.id)}
                        >
                            <Icon size={16} aria-hidden="true" />
                            <span>{t.label}</span>
                        </button>

                        {subs && (
                            <div className="th-side-sub">
                                {subs.map((s) => (
                                    <button
                                        key={s.id}
                                        type="button"
                                        className="th-side-link is-sub"
                                        aria-current={tab === t.id && current === s.id ? 'page' : undefined}
                                        onClick={() => onSelect(t.id, s.id as ScalesSection | ChordsSection)}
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