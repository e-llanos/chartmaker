'use client';

import { Fragment, useEffect, useState } from 'react';
import { LuChevronRight, LuPanelLeftClose, LuPanelLeftOpen } from 'react-icons/lu';
import { DEFAULT_VIEW, groupLabel, viewDef, type TheoryView } from '../tabs';
import ChordBasics from './ChordBasics';
import ChordBuilder from './ChordBuilder';
import ChordInversions from './ChordInversions';
import ChordTypes from './ChordTypes';
import ChordVoicing from './ChordVoicing';
import DegreesGuide from './DegreesGuide';
import HarmonyGuide from './HarmonyGuide';
import IntervalGuide from './IntervalGuide';
import NotesExplorer from './NotesExplorer';
import ScaleBuilder from './ScaleBuilder';
import ScaleRules from './ScaleRules';
import SymbolsGuide from './SymbolsGuide';
import TheorySidebar from './TheorySidebar';
import NotesGuide from './NotesGuide';
import { TheoryNavProvider } from './TheoryNav';
import { useIsMobile } from './useIsMobile';

interface TheoryWorkspaceProps {
    initialView: TheoryView;
    /** Estado de escritorio guardado en la cookie `th-side` (lo lee el servidor). */
    initialOpen: boolean;
}

/** Refleja la vista en la URL sin navegar y limpia los parámetros antiguos. */
function syncUrl(view: TheoryView) {
    const url = new URL(window.location.href);
    url.searchParams.delete('tab');
    url.searchParams.delete('section');
    if (view === DEFAULT_VIEW) url.searchParams.delete('v');
    else url.searchParams.set('v', view);
    window.history.replaceState(null, '', `${url.pathname}${url.search}`);
}

/** Los paneles quedan montados y solo se oculta el que no toca: cada uno conserva lo elegido. */
function Panel({ id, view, children }: { id: TheoryView; view: TheoryView; children: React.ReactNode }) {
    return <div hidden={view !== id}>{children}</div>;
}

export default function TheoryWorkspace({ initialView, initialOpen }: TheoryWorkspaceProps) {
    const isMobile = useIsMobile();
    const [view, setView] = useState<TheoryView>(initialView);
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

    function select(next: TheoryView) {
        setView(next);
        setDrawer(false);
        syncUrl(next);
        window.scrollTo({ top: 0 });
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
    const def = viewDef(view);

    // Ubicación actual: Teoría › Acordes › Inversiones
    const trail = ['Teoría', groupLabel(def.group), def.label];

    return (
        <TheoryNavProvider value={select}>
            <div className="th-layout" data-sidebar={open ? 'open' : 'closed'} data-drawer={drawer ? 'open' : 'closed'}>
                {drawer && <div className="th-backdrop" onClick={() => setDrawer(false)} aria-hidden="true" />}
                <TheorySidebar view={view} onSelect={select} />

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

                    <Panel id="notes-basics" view={view}><NotesGuide /></Panel>
                    <Panel id="intervals" view={view}><IntervalGuide /></Panel>
                    <Panel id="scale-rules" view={view}><ScaleRules /></Panel>
                    <Panel id="degrees" view={view}><DegreesGuide /></Panel>
                    <Panel id="chord-basics" view={view}><ChordBasics /></Panel>
                    <Panel id="chord-types" view={view}><ChordTypes /></Panel>
                    <Panel id="chord-inversions" view={view}><ChordInversions /></Panel>
                    <Panel id="chord-voicing" view={view}><ChordVoicing /></Panel>
                    <Panel id="harmony" view={view}><HarmonyGuide /></Panel>
                    <Panel id="symbols" view={view}><SymbolsGuide /></Panel>
                    <Panel id="scale-explorer" view={view}><ScaleBuilder /></Panel>
                    <Panel id="chord-builder" view={view}><ChordBuilder /></Panel>
                    <Panel id="notes-instrument" view={view}><NotesExplorer /></Panel>
                </section>
            </div>
        </TheoryNavProvider>
    );
}