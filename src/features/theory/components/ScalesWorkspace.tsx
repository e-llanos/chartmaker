'use client';

import type { ScalesSection } from '../tabs';
import DegreesGuide from './DegreesGuide';
import IntervalGuide from './IntervalGuide';
import ScaleBuilder from './ScaleBuilder';
import ScaleRules from './ScaleRules';

interface ScalesWorkspaceProps {
    section: ScalesSection;
}

/** Escalas: el explorador y la teoría que lo explica. La sección activa la elige el panel lateral. */
export default function ScalesWorkspace({ section }: ScalesWorkspaceProps) {
    return (
        <>
            <div hidden={section !== 'explore'}><ScaleBuilder /></div>
            <div hidden={section !== 'intervals'}><IntervalGuide /></div>
            <div hidden={section !== 'rules'}><ScaleRules /></div>
            <div hidden={section !== 'degrees'}><DegreesGuide /></div>
        </>
    );
}