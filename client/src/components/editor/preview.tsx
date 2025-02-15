import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { Card } from '@/components/ui/card';

interface PreviewProps {
  content: string;  // Changed from code to content
}

export function Preview({ content }: PreviewProps) {  // Changed from code to content
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const renderDiagram = async () => {
      if (!containerRef.current) return;

      try {
        // Clear previous content and error
        containerRef.current.innerHTML = '';
        setError(null);

        // Clean up the content by removing extra whitespace
        const cleanContent = content.trim();

        if (!cleanContent) {
          containerRef.current.innerHTML = '<div class="text-muted-foreground p-4">Enter a Mermaid diagram to see the preview</div>';
          return;
        }

        // Initialize mermaid with default config
        mermaid.initialize({
          startOnLoad: false,
          theme: 'default',
          securityLevel: 'strict',
        });

        // Generate and insert the SVG
        const { svg } = await mermaid.render('preview-diagram', cleanContent);
        containerRef.current.innerHTML = svg;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to render diagram');
        if (containerRef.current) {
          containerRef.current.innerHTML = '';
        }
      }
    };

    renderDiagram();
  }, [content]);  // Changed from code to content

  return (
    <Card className="w-full h-full overflow-auto bg-background p-4">
      {error ? (
        <div className="text-destructive p-4 text-sm">
          Error: {error}
        </div>
      ) : (
        <div ref={containerRef} id="preview" className="w-full h-full flex items-center justify-center" />
      )}
    </Card>
  );
}