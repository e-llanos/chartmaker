'use client';

import Link from 'next/link';
import type { IconType } from 'react-icons';
import {
    LuArrowUpDown,
    LuAudioWaveform,
    LuBlocks,
    LuGuitar,
    LuHash,
    LuLayers,
    LuLayoutGrid,
    LuListOrdered,
    LuMusic2,
    LuRepeat,
    LuRuler,
    LuWaypoints,
    LuWrench,
} from 'react-icons/lu';
import { THEORY_GROUPS, THEORY_VIEWS, theoryPath, type TheoryView } from '../tabs';

/** Un icono por vista. Sin Partial: TS avisa si falta alguna. */
const VIEW_ICONS: Record<TheoryView, IconType> = {
    // Fundamentos
    'notes-basics': LuMusic2,
    intervals: LuRuler,
    // Escalas
    'scale-rules': LuBlocks,
    degrees: LuListOrdered,
    // Acordes
    'chord-basics': LuLayers,
    'chord-types': LuLayoutGrid,
    'chord-inversions': LuArrowUpDown,
    'chord-voicing': LuRepeat,
    // Armonía
    harmony: LuWaypoints,
    // Referencia
    symbols: LuHash,
    // Herramientas
    'scale-explorer': LuAudioWaveform,
    'chord-builder': LuWrench,
    'notes-instrument': LuGuitar,
};

interface TheorySidebarProps {
    view: TheoryView;
    onSelect: (view: TheoryView) => void;
}

/** Todo el material de teoría y las herramientas, agrupado en un solo panel. */
export default function TheorySidebar({ view, onSelect }: TheorySidebarProps) {
    return (
        <nav id="th-side" className="th-side" aria-label="Secciones de teoría">
            <div className="th-side-inner">
                <h2>Teoría</h2>

                {THEORY_GROUPS.map((g) => (
                    <div key={g.id} className="th-side-group">
                        <p className="th-side-label">{g.label}</p>
                        {THEORY_VIEWS.filter((v) => v.group === g.id).map((v) => {
                            const Icon = VIEW_ICONS[v.id];
                            return (
                                <Link
                                    key={v.id}
                                    href={theoryPath(v.id)}
                                    prefetch={false}
                                    className="th-side-link"
                                    aria-current={view === v.id ? 'page' : undefined}
                                    onClick={(e) => {
                                        // Clic normal: cambia la vista sin recargar. Con Ctrl, Cmd, Mayús o botón del medio, el navegador abre el enlace.
                                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                                        e.preventDefault();
                                        onSelect(v.id);
                                    }}
                                >
                                    <Icon size={16} aria-hidden="true" />
                                    <span>{v.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </div>
        </nav>
    );
}