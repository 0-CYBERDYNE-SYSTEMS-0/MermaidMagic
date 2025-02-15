import mermaid from "mermaid";
import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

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
      startOnLoad: true,
      theme: "default",
      securityLevel: "strict",
    });
  }, []);

  useEffect(() => {
    async function render() {
      try {
        setLoading(true);
        setError("");
        const { svg } = await mermaid.render("preview", content);
        setSvg(svg);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to render diagram");
      } finally {
        setLoading(false);
      }
    }
    render();
  }, [content]);

  if (loading) {
    return <Skeleton className="w-full h-full" />;
  }

  if (error) {
    return (
      <Card className="m-4 p-4 text-red-500">
        <pre className="whitespace-pre-wrap">{error}</pre>
      </Card>
    );
  }

  return (
    <div
      id="preview"
      ref={containerRef}
      className="w-full h-full flex items-center justify-center p-4 overflow-auto"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}