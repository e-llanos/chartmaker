'use client';

import { useState } from 'react';
import DegreesGuide from './DegreesGuide';
import IntervalGuide from './IntervalGuide';
import ScaleBuilder from './ScaleBuilder';
import ScaleRules from './ScaleRules';

type Section = 'explore' | 'intervals' | 'degrees' | 'rules';

const SECTIONS: ReadonlyArray<{ id: Section; label: string }> = [
    { id: 'explore', label: 'Explorar' },
    { id: 'intervals', label: 'Intervalos' },
    { id: 'degrees', label: 'Grados' },
    { id: 'rules', label: 'Cómo se construyen' },
];

/** Escalas: el explorador y, al lado, la teoría que lo explica (intervalos, grados y reglas de construcción). */
export default function ScalesWorkspace() {
    const [section, setSection] = useState<Section>('explore');

    return (
        <div className="th-panel">
            <div className="th-toggle th-subnav" role="group" aria-label="Contenido de escalas">
                {SECTIONS.map((s) => (
                    <button key={s.id} type="button" className="th-toggle-btn"
                        aria-pressed={section === s.id} onClick={() => setSection(s.id)}>
                        {s.label}
                    </button>
                ))}
            </div>

            {/* Los paneles quedan montados: al cambiar de sección se conserva lo elegido en cada uno */}
            <div hidden={section !== 'explore'}><ScaleBuilder /></div>
            <div hidden={section !== 'intervals'}><IntervalGuide /></div>
            <div hidden={section !== 'degrees'}><DegreesGuide /></div>
            <div hidden={section !== 'rules'}><ScaleRules /></div>
        </div>
    );
}