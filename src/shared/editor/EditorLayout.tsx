'use client';

import { useRef, useState, type ReactNode } from 'react';
import { LuEye, LuPencil } from 'react-icons/lu';

interface EditorLayoutProps {
  tools: ReactNode;
  /** Zona de escritura propia: en pantallas anchas pasa a ser una tercera columna. */
  main?: ReactNode;
  preview: ReactNode;
}

type View = 'edit' | 'preview';

/**
 * Disposición común de los editores:
 * herramientas | (texto) | visualizador en vivo.
 * En móvil muestra una sola parte a la vez y deja cambiar con las pestañas.
 */
export default function EditorLayout({ tools, main, preview }: EditorLayoutProps) {
  const [view, setView] = useState<View>('edit');
  const shellRef = useRef<HTMLDivElement>(null);

  const choose = (next: View) => {
    if (next === view) return;
    setView(next);
    // al cambiar de parte se empieza desde arriba, no donde estaba el scroll de la otra
    shellRef.current?.scrollIntoView({ block: 'start' });
  };

  const toolsPanel = <aside className="editor-tools" aria-label="Herramientas de edición">{tools}</aside>;
  const previewPanel = <section className="editor-preview" aria-label="Vista previa">{preview}</section>;

  return (
    <div className="editor-shell" data-view={view} ref={shellRef}>
      <div className="editor-tabs" role="tablist" aria-label="Parte del editor">
        <button type="button" role="tab" aria-selected={view === 'edit'} onClick={() => choose('edit')}>
          <LuPencil size={16} aria-hidden="true" />
          Editar
        </button>
        <button type="button" role="tab" aria-selected={view === 'preview'} onClick={() => choose('preview')}>
          <LuEye size={16} aria-hidden="true" />
          Vista previa
        </button>
      </div>

      {main ? (
        <div className="editor-layout has-main">
          <div className="editor-side">
            {toolsPanel}
            <section className="editor-main" aria-label="Texto del cifrado">{main}</section>
          </div>
          {previewPanel}
        </div>
      ) : (
        <div className="editor-layout">{toolsPanel}{previewPanel}</div>
      )}
    </div>
  );
}