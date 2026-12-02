'use client';

import { Fragment, useEffect, useState } from 'react';
import { LuChevronRight, LuPanelLeftClose, LuPanelLeftOpen } from 'react-icons/lu';
import { SCALES_SECTIONS, THEORY_TABS, type ScalesSection, type TheoryTab } from '../tabs';
import ChordBuilder from './ChordBuilder';
import HarmonyGuide from './HarmonyGuide';
import NotesExplorer from './NotesExplorer';
import ScalesWorkspace from './ScalesWorkspace';
import SymbolsGuide from './SymbolsGuide';
import TheorySidebar from './TheorySidebar';
import { useIsMobile } from './useIsMobile';

interface TheoryWorkspaceProps {
    initialTab: TheoryTab;
    initialSection: ScalesSection;
    /** Estado de escritorio guardado en la cookie `th-side` (lo lee el servidor). */
    initialOpen: boolean;
}

/** Refleja la sección en la URL sin navegar. */
function syncUrl(tab: TheoryTab, section: ScalesSection) {
    const url = new URL(window.location.href);
    if (tab === 'scales') url.searchParams.delete('tab');
    else url.searchParams.set('tab', tab);
    if (tab === 'scales' && section !== 'explore') url.searchParams.set('section', section);
    else url.searchParams.delete('section');
    window.history.replaceState(null, '', `${url.pathname}${url.search}`);
}

export default function TheoryWorkspace({ initialTab, initialSection, initialOpen }: TheoryWorkspaceProps) {
    const isMobile = useIsMobile();
    const [tab, setTab] = useState<TheoryTab>(initialTab);
    const [section, setSection] = useState<ScalesSection>(initialSection);
    const [open, setOpen] = useState(initialOpen); // escritorio y tablet: se recuerda
    const [drawer, setDrawer] = useState(false); // móvil: empieza cerrado

    // Escape cierra el cajón en móvil.
    useEffect(() => {
        if (!drawer) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setDrawer(false);
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [drawer]);

    function select(nextTab: TheoryTab, nextSection: ScalesSection = section) {
        setTab(nextTab);
        setSection(nextSection);
        setDrawer(false);
        syncUrl(nextTab, nextSection);
    }

    function toggleSide() {
        if (isMobile) {
            setDrawer((d) => !d);
            return;
        }
        const next = !open;
        setOpen(next);
        document.cookie = `th-side=${next ? 'open' : 'closed'}; path=/; max-age=31536000; samesite=lax`;
    }

    const visible = isMobile ? drawer : open;
    const toggleLabel = visible ? 'Ocultar secciones' : 'Mostrar secciones';
    const tabLabel = THEORY_TABS.find((t) => t.id === tab)?.label ?? '';
    const sectionLabel = tab === 'scales' ? SCALES_SECTIONS.find((s) => s.id === section)?.label : undefined;

    // Ubicación actual: Teoría › Escalas › Intervalos
    const trail = ['Teoría', tabLabel, ...(sectionLabel ? [sectionLabel] : [])];

    return (
        <div className="th-layout" data-sidebar={open ? 'open' : 'closed'} data-drawer={drawer ? 'open' : 'closed'}>
            {drawer && <div className="th-backdrop" onClick={() => setDrawer(false)} aria-hidden="true" />}
            <TheorySidebar tab={tab} section={section} onSelect={select} />

            <section className="th-content">
                <div className="th-bar">
                    <button
                        type="button"
                        className="th-bar-btn"
                        onClick={toggleSide}
                        aria-expanded={visible}
                        aria-controls="th-side"
                        aria-label={toggleLabel}
                        title={toggleLabel}
                    >
                        {visible
                            ? <LuPanelLeftClose size={18} aria-hidden="true" />
                            : <LuPanelLeftOpen size={18} aria-hidden="true" />}
                    </button>
                    <span className="th-bar-sep" aria-hidden="true" />
                    <nav className="th-crumbs" aria-label="Ubicación">
                        {trail.map((label, i) => (
                            <Fragment key={label}>
                                {i > 0 && <LuChevronRight size={14} aria-hidden="true" />}
                                {i === trail.length - 1
                                    ? <span className="is-current" aria-current="page">{label}</span>
                                    : <span>{label}</span>}
                            </Fragment>
                        ))}
                    </nav>
                </div>

                <header className="theory-header">
                    <h1>Teoría musical</h1>
                    <p>Escalas, acordes, armonía y la simbología que usan los charts, con herramientas para construirlos en cualquier tonalidad.</p>
                </header>

                {/* Los paneles quedan montados: al cambiar de sección se conserva lo elegido en cada uno */}
                <div hidden={tab !== 'scales'}><ScalesWorkspace section={section} /></div>
                <div hidden={tab !== 'chords'}><ChordBuilder /></div>
                <div hidden={tab !== 'harmony'}><HarmonyGuide /></div>
                <div hidden={tab !== 'notes'}><NotesExplorer /></div>
                <div hidden={tab !== 'symbols'}><SymbolsGuide /></div>
            </section>
        </div>
    );
}