import { useEffect, useRef } from "react";
import mermaid from "mermaid";

interface PreviewProps {
  content: string;
}

export function Preview({ content }: PreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const renderDiagram = async () => {
      try {
        // Clear the container
        containerRef.current!.innerHTML = "";

        // Initialize mermaid with dark theme support
        mermaid.initialize({
          startOnLoad: false,
          theme: document.documentElement.classList.contains('dark') ? 'dark' : 'default',
          securityLevel: 'loose',
        });

        // Generate and insert diagram
        const { svg } = await mermaid.render('diagram', content.trim());
        containerRef.current!.innerHTML = svg;
      } catch (error) {
        console.error("Mermaid render error:", error);
        containerRef.current!.innerHTML = `<div class="text-destructive p-4">Failed to render diagram: ${error instanceof Error ? error.message : 'Unknown error'}</div>`;
      }
    };

    renderDiagram();
  }, [content]);

  return (
    <div className="h-full w-full overflow-auto p-4 bg-background">
      <div id="preview" ref={containerRef} className="flex items-center justify-center min-h-full" />
    </div>
  );
}