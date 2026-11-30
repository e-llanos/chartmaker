'use client';

import { useEffect, useRef, useState } from 'react';
import { segments } from '@/domain/chart/utils';

export type MarkerGap = 'compact' | 'normal';
export type MarkersMode = 'off' | MarkerGap;

/** Estimación del ancho de un compás, en em. */
const CHAR_EM = 0.62; // un carácter de acorde en negrita
const SIMILE_EM = 2.5;
/** Aire que lleva cada compás además de su contenido: súbelo para filas más holgadas. */
const BREATH_EM = 1.4;
const MIN_EM = 4;
const GUTTER_EM = 2.6;
export const MAX_PER_ROW = 16;

/** Espacio alrededor de un acorde y ancho de un marcador "/", según el espaciado elegido. */
const PAD: Record<MarkerGap, { chord: number; slash: number }> = {
    compact: { chord: 0.6, slash: 0.75 },
    normal: { chord: 1, slash: 1.2 },
};

/** Ancho que necesita un compás (contenido + aire), en em. */
export function measureEm(
    beats: string[],
    simile: boolean | undefined,
    mapChord: (chord: string) => string,
    mode: MarkersMode,
): number {
    if (simile) return Math.max(MIN_EM, SIMILE_EM) + BREATH_EM;

    const cells = beats.map((b) => (b.trim() ? mapChord(b.trim()) : ''));
    let content: number;

    if (mode === 'off') {
        // cada acorde ocupa los tiempos hasta el siguiente: necesita su ancho repartido entre ellos
        const parts = segments(cells);
        const total = parts.reduce((n, p) => n + p.span, 0);
        const per = Math.max(0.75, ...parts.map((p) => (p.chord ? (p.chord.length * CHAR_EM + 0.6) / p.span : 0)));
        content = total * per;
    } else {
        const pad = PAD[mode];
        content = cells.reduce((n, c) => n + (c ? c.length * CHAR_EM + pad.chord : pad.slash), 0);
    }
    return Math.max(MIN_EM, content) + BREATH_EM;
}

/** Reparte los compases en filas según el ancho que ocupa cada uno. */
export function packRows<T extends { em: number }>(items: T[], avail: number): T[][] {
    const rows: T[][] = [];
    let row: T[] = [];
    let sum = 0;
    for (const it of items) {
        if (row.length > 0 && (sum + it.em > avail || row.length >= MAX_PER_ROW)) {
            rows.push(row);
            row = [];
            sum = 0;
        }
        row.push(it);
        sum += it.em;
    }
    if (row.length > 0) rows.push(row);
    return rows;
}

/**
 * Mide el contenedor y devuelve el ancho disponible para compases, en em.
 * `hostRef` va en el contenedor y `probeRef` en un `<span className="flow-probe">` dentro de él.
 */
export function useFlowBox() {
    const hostRef = useRef<HTMLElement>(null);
    const probeRef = useRef<HTMLSpanElement>(null);
    const [box, setBox] = useState({ width: 0, em: 16 });

    useEffect(() => {
        const host = hostRef.current;
        const probe = probeRef.current;
        if (!host || !probe) return;

        const measure = () => {
            const width = host.clientWidth;
            const em = probe.offsetWidth || 16; // 1em en píxeles: sigue al tamaño del texto
            setBox((prev) => (prev.width === width && prev.em === em ? prev : { width, em }));
        };

        const observer = new ResizeObserver(measure);
        observer.observe(host);
        observer.observe(probe);
        return () => observer.disconnect();
    }, []);

    // Antes de medir, un valor razonable para la primera pintura
    const avail = box.width === 0 ? 24 : Math.max(MIN_EM, box.width / box.em - GUTTER_EM);
    return { hostRef, probeRef, avail };
}