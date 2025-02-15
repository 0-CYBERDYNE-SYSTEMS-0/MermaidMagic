
import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { Card } from '@/components/ui/card';
import { useTheme } from '@/hooks/use-theme';

interface PreviewProps {
  code?: string;
}

export function Preview({ code = '' }: PreviewProps) {
  const { theme } = useTheme();
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const renderDiagram = async () => {
      if (!containerRef.current) return;
      
      try {
        containerRef.current.innerHTML = '';
        setError(null);

        const cleanCode = (code || '').trim();
        if (!cleanCode) {
          containerRef.current.innerHTML = 
            '<div class="text-muted-foreground p-4">Enter a Mermaid diagram to see the preview</div>';
          return;
        }

        // Initialize with current theme
        mermaid.initialize({
          startOnLoad: false,
          theme: theme === 'dark' ? 'dark' : 'default',
          securityLevel: 'loose',
          fontFamily: 'sans-serif'
        });

        const { svg } = await mermaid.render(`mermaid-${Date.now()}`, cleanCode);
        containerRef.current.innerHTML = svg;

      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to render diagram');
        if (containerRef.current) {
          containerRef.current.innerHTML = '';
        }
      }
    };

    renderDiagram();
  }, [code, theme]);

  return (
    <Card className="w-full h-full overflow-auto bg-background p-4">
      {error ? (
        <div className="text-destructive p-4 text-sm">
          Error: {error}
        </div>
      ) : (
        <div 
          ref={containerRef}
          className="w-full h-full flex items-center justify-center"
        />
      )}
    </Card>
  );
}
