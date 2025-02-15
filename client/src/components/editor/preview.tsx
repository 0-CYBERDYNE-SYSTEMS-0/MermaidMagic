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
        containerRef.current!.innerHTML = "";
        // Remove markdown wrapper if present
        const cleanCode = (content || '')
          .trim()
          .replace(/^```mermaid\n?/, '')
          .replace(/\n?```$/, '');
        
        if (!cleanCode) {
          containerRef.current.innerHTML = '<div class="text-muted-foreground p-4">Enter a Mermaid diagram</div>';
          return;
        }

        await mermaid.initialize({
          startOnLoad: false,
          theme: document.documentElement.classList.contains('dark') ? 'dark' : 'default',
          securityLevel: 'loose',
          fontFamily: 'sans-serif'
        });

        const { svg } = await mermaid.render(`mermaid-${Date.now()}`, cleanCode);
        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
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