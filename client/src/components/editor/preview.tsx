import mermaid from "mermaid";
import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface PreviewProps {
  content: string;
}

export function Preview({ content }: PreviewProps) {
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: "default",
      securityLevel: "loose",
      fontFamily: "JetBrains Mono",
    });
  }, []);

  useEffect(() => {
    const renderDiagram = async () => {
      try {
        setLoading(true);
        setError("");
        const { svg } = await mermaid.render("preview-diagram", content);
        setSvg(svg);
      } catch (err) {
        console.error("Mermaid render error:", err);
        setError(err instanceof Error ? err.message : "Failed to render diagram");
        setSvg("");
      } finally {
        setLoading(false);
      }
    };

    // Debounce the rendering
    const timeoutId = setTimeout(renderDiagram, 300);
    return () => clearTimeout(timeoutId);
  }, [content]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center p-8">
        <div className="space-y-4 w-full max-w-2xl">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-32" />
          <Skeleton className="h-8 w-1/2" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="m-4 p-6 border-red-200 bg-red-50 dark:bg-red-950/20">
        <div className="flex items-start gap-4">
          <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
          <div className="space-y-2">
            <h3 className="font-semibold text-red-700 dark:text-red-400">
              Diagram Error
            </h3>
            <pre className="text-sm text-red-600 dark:text-red-300 whitespace-pre-wrap font-mono">
              {error}
            </pre>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div
      id="preview-diagram"
      ref={containerRef}
      className={cn(
        "w-full h-full flex items-center justify-center p-4 overflow-auto",
        "bg-white dark:bg-gray-900 transition-colors duration-200"
      )}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}