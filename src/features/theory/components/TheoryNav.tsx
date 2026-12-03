'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { viewDef, type TheoryView } from '../tabs';

const TheoryNavContext = createContext<((view: TheoryView) => void) | null>(null);

export const TheoryNavProvider = TheoryNavContext.Provider;

interface ViewLinkProps {
    to: TheoryView;
    /** Texto del enlace; por defecto, el nombre de la vista. */
    children?: ReactNode;
}

/** Enlace a otra vista de teoría o herramienta, dentro del mismo panel lateral. */
export function ViewLink({ to, children }: ViewLinkProps) {
    const go = useContext(TheoryNavContext);
    const label = children ?? viewDef(to).label;
    if (!go) return <>{label}</>;
    return (
        <button type="button" className="th-link" onClick={() => go(to)}>
            {label}
        </button>
    );
}