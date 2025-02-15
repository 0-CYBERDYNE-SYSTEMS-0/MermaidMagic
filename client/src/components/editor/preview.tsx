import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { Card } from '@/components/ui/card';

interface PreviewProps {
  code?: string;
}

export function Preview({ code = '' }: PreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const renderDiagram = async () => {
      if (!containerRef.current) return;

      try {
        // Clear previous content and error
        containerRef.current.innerHTML = '';
        setError(null);

        const cleanCode = (code || '').trim();
        if (!cleanCode) {
          containerRef.current.innerHTML = '<div class="text-muted-foreground p-4">Enter a Mermaid diagram to see the preview</div>';
          return;
        }

        // Initialize mermaid with specific config
        mermaid.initialize({
          startOnLoad: true,
          theme: 'dark',
          securityLevel: 'loose',
          fontFamily: 'sans-serif'
        });

        // Create a wrapper div with unique id
        const wrapper = document.createElement('div');
        wrapper.id = `mermaid-${Date.now()}`;
        wrapper.className = 'mermaid';
        wrapper.textContent = cleanCode;
        containerRef.current.appendChild(wrapper);

        // Render the diagram
        await mermaid.run();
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