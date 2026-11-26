'use client';

import { useMemo, useState } from 'react';
import { LuColumns3, LuSlash, LuWrapText } from 'react-icons/lu';
import { CHART_STYLE_LABELS, type Chart, type ChartStyle } from '@/domain/chart/types';
import { timeSignature } from '@/domain/chart/utils';
import { beatsPerMeasure } from '@/domain/music/core/meter';
import { computeBadges, SECTION_TYPES } from '@/domain/sections/section-types';
import type { SongCreate, SongInput } from '@/domain/song/types';
import SectionCard from '@/shared/viewer/SectionCard';
import SongHeader from '@/shared/viewer/SongHeader';
import { useChordMapper, useResolvedSettings } from '@/shared/viewer/useChordMapper';
import type { ViewerSettings } from '@/shared/viewer/useViewerSettings';
import ViewerFrame from '@/shared/viewer/ViewerFrame';
import type { SectionsLayout } from '@/shared/viewer/ViewerToolbar';
import Select from '@/shared/ui/Select';
import { exportMetaItems } from '@/shared/export/export-meta';
import { buildPdfChart } from '@/shared/export/pdf/pdf-chart';
import { chartPdfExport } from '@/shared/export/pdf/pdf-export';
import AdvancedSection from './AdvancedSection';
import MeasureBox from './MeasureBox';
import AdvancedFlow from './AdvancedFlow';
import type { MarkerGap, MarkersMode } from './flow-layout';

interface ChartViewerProps {
    song: SongInput;
    chart: Chart;
    /** Fuerza el estilo (lo usa el editor). Si se omite, el visor ofrece un selector temporal. */
    style?: ChartStyle;
    /** Ajustes compartidos entre pestañas; si se omite, el visor usa los suyos. */
    settings?: ViewerSettings;
    /** La cabecera la dibuja el contenedor de la canción. */
    hideHeader?: boolean;
}

export default function ChartViewer({
    song, chart, style: forcedStyle, settings: sharedSettings, hideHeader = false,
}: ChartViewerProps) {
    const settings = useResolvedSettings(sharedSettings);
    const { displayKey, mapChord } = useChordMapper(song.key, settings);

    // El estilo guardado manda; el selector solo lo cambia mientras se mira (no se guarda).
    const [chosen, setChosen] = useState<ChartStyle | null>(null);
    const style = forcedStyle ?? chosen ?? chart.style;
    const advanced = style === 'advanced';

    const [layout, setLayout] = useState<SectionsLayout>('list');
    const [highlighted, setHighlighted] = useState<string | null>(null);
    const [markers, setMarkers] = useState(true);
    const [markerGap, setMarkerGap] = useState<MarkerGap>('compact');
    const [fit, setFit] = useState(true);
    const markersMode: MarkersMode = markers ? markerGap : 'off';

    const [continuous, setContinuous] = useState(false);

    const badges = useMemo(() => computeBadges(chart.sections), [chart.sections]);
    const count = beatsPerMeasure(song.compas);
    const time = useMemo(() => timeSignature(song.compas), [song.compas]);

    const exportSong = useMemo<SongCreate>(() => ({ ...song, chart }), [song, chart]);

    const pdfExport = useMemo(
        () => chartPdfExport(buildPdfChart({
            title: song.title,
            artist: song.artist,
            meta: exportMetaItems(song, displayKey, settings.notation, settings.reference),
            style,
            layout: advanced ? 'list' : layout,
            time,
            count,
            sections: chart.sections,
            badges,
            mapChord,
            markers,
            markerGap,
            continuous,
        })),
        [song, displayKey, settings.notation, settings.reference, style, time, count, chart.sections, badges, mapChord, markers, markerGap, continuous]
    );

    const styleControl = forcedStyle ? null : (
        <Select
            label="Estilo del chart"
            value={style}
            onChange={setChosen}
            options={(Object.keys(CHART_STYLE_LABELS) as ChartStyle[]).map((s) => ({
                value: s,
                label: `Estilo ${CHART_STYLE_LABELS[s].toLowerCase()}`,
            }))}
        />
    );

    const controls = (
        <>
            {styleControl && (
                <div className="pref-row">
                    <span className="pref-label">Estilo del chart</span>
                    {styleControl}
                </div>
            )}
            <div className="pref-row">
                <span className="pref-label">
                    <LuSlash size={18} aria-hidden="true" />
                    <span>
                        Marcadores de posición
                        <small className="pref-hint">Marca los tiempos sin acorde, juntos entre sí</small>
                    </span>
                </span>
                <button
                    type="button"
                    role="switch"
                    className="switch"
                    aria-label="Marcadores de posición"
                    aria-checked={markers}
                    onClick={() => setMarkers((m) => !m)}
                />
            </div>
            {markers && (
                <div className="pref-row">
                    <span className="pref-label">Espaciado de marcadores</span>
                    <Select
                        label="Espaciado de marcadores"
                        value={markerGap}
                        onChange={setMarkerGap}
                        options={[
                            { value: 'compact', label: 'Estrecho' },
                            { value: 'normal', label: 'Normal' },
                        ]}
                    />
                </div>
            )}
            {advanced && (
                <>
                    <div className="pref-row">
                        <span className="pref-label">
                            <LuWrapText size={18} aria-hidden="true" />
                            <span>
                                Secciones continuas
                                <small className="pref-hint">Cada sección sigue donde acaba la anterior</small>
                            </span>
                        </span>
                        <button
                            type="button"
                            role="switch"
                            className="switch"
                            aria-label="Secciones continuas"
                            aria-checked={continuous}
                            onClick={() => setContinuous((c) => !c)}
                        />
                    </div>
                    {!continuous && (
                        <div className="pref-row">
                            <span className="pref-label">
                                <LuColumns3 size={18} aria-hidden="true" />
                                <span>
                                    Ajustar compases al ancho
                                    <small className="pref-hint">Cada compás ocupa lo que necesita; apagado usa «por fila»</small>
                                </span>
                            </span>
                            <button
                                type="button"
                                role="switch"
                                className="switch"
                                aria-label="Ajustar compases al ancho"
                                aria-checked={fit}
                                onClick={() => setFit((f) => !f)}
                            />
                        </div>
                    )}
                </>
            )}
        </>
    );

    return (
        <ViewerFrame
            header={hideHeader ? null : <SongHeader title={song.title} meta={song} />}
            title={song.title}
            hideTitle
            song={exportSong}
            settings={settings}
            originalKey={song.key}
            displayKey={displayKey}
            badges={badges}
            navScope={advanced ? 'score' : 'chart'}
            layout={advanced ? undefined : layout}
            onLayoutChange={advanced ? undefined : setLayout}
            controls={controls}
            isEmpty={chart.sections.length === 0}
            emptyMessage="Este chart está vacío."
            pdf={pdfExport}
        >
            {advanced ? (
                <div className="score" data-markers={markersMode}>
                    {continuous ? (
                        <AdvancedFlow
                            sections={chart.sections}
                            badges={badges}
                            count={count}
                            time={time}
                            mapChord={mapChord}
                            mode={markersMode}
                        />
                    ) : (
                        chart.sections.map((s, i) => (
                            <AdvancedSection
                                key={s.id}
                                section={s}
                                first={i === 0}
                                count={count}
                                time={time}
                                mapChord={mapChord}
                                fit={fit}
                                mode={markersMode}
                            />
                        ))
                    )}
                </div>
            ) : (
                <div className="measures-grid" data-markers={markersMode}>
                    {chart.sections.map((s, i) => (
                        <SectionCard
                            key={s.id}
                            domId={`chart-${s.id}`}
                            badge={badges[i]}
                            label={s.label || SECTION_TYPES[s.type].label}
                            note={s.note}
                            repeat={s.repeat}
                            highlighted={highlighted === s.id}
                            onToggleHighlight={() => setHighlighted((h) => (h === s.id ? null : s.id))}
                        >
                            {s.measures.length === 0 ? (
                                <p className="line-comment">Sin compases.</p>
                            ) : (
                                <div className="measures-grid">
                                    {s.measures.map((m, j) => (
                                        <MeasureBox key={j} measure={m} count={count} mapChord={mapChord} />
                                    ))}
                                </div>
                            )}
                        </SectionCard>
                    ))}
                </div>
            )}
        </ViewerFrame>
    );
}