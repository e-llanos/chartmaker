import type { ReactNode } from 'react';

interface EditorLayoutProps {
  tools: ReactNode;
  main?: ReactNode;
  preview: ReactNode;
}

/**
 * Disposición común de los editores:
 * herramientas | (texto) | visualizador en vivo.
 */
export default function EditorLayout({ tools, main, preview }: EditorLayoutProps) {
  const toolsPanel = <aside className="editor-tools" aria-label="Herramientas de edición">{tools}</aside>;
  const previewPanel = <section className="editor-preview" aria-label="Vista previa">{preview}</section>;

  if (!main) {
    return <div className="editor-layout">{toolsPanel}{previewPanel}</div>;
  }

  return (
    <div className="editor-layout has-main">
      <div className="editor-side">
        {toolsPanel}
        <section className="editor-main" aria-label="Texto del cifrado">{main}</section>
      </div>
      {previewPanel}
    </div>
  );
}