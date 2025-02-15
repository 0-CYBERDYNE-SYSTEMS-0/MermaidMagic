import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { Card } from '@/components/ui/card';

interface PreviewProps {
  code?: string;  // Make code optional
}

export function Preview({ code = '' }: PreviewProps) {  // Provide default empty string
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const renderDiagram = async () => {
      if (!containerRef.current) return;

      try {
        // Clear previous content and error
        containerRef.current.innerHTML = '';
        setError(null);

        // Clean up the code by removing extra whitespace
        const cleanCode = (code || '').trim();

        if (!cleanCode) {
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
        const { svg } = await mermaid.render('preview-diagram', cleanCode);
        containerRef.current.innerHTML = svg;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to render diagram');
        if (containerRef.current) {
          containerRef.current.innerHTML = '';
        }
      }
    };

    renderDiagram();
  }, [code]);

  return (
    <Card className="w-full h-full overflow-auto bg-background p-4">
      {error ? (
        <div className="text-destructive p-4 text-sm">
          Error: {error}
        </div>
      ) : (
        <div ref={containerRef} className="w-full h-full flex items-center justify-center" />
      )}
    </Card>
  );
}