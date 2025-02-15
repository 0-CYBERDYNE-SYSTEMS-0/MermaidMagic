import { useEffect, useRef } from "react";
import mermaid from "mermaid";
import { useTheme } from "@/hooks/use-theme";

interface PreviewProps {
  content: string;
}

mermaid.initialize({
  startOnLoad: false,
  theme: "default",
  securityLevel: "loose",
  fontFamily: "JetBrains Mono",
});

export function Preview({ content }: PreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    container.innerHTML = ""; // Clear previous render

    // Create a wrapper div for the diagram
    const wrapper = document.createElement("div");
    wrapper.className = "mermaid";
    wrapper.textContent = content;
    container.appendChild(wrapper);

    mermaid.initialize({
      theme: theme === "dark" ? "dark" : "default",
      startOnLoad: false,
      securityLevel: "loose",
      fontFamily: "JetBrains Mono",
    });

    try {
      mermaid.render("diagram", content).then(({ svg }) => {
        container.innerHTML = svg;
      }).catch((error) => {
        console.error("Mermaid render error:", error);
        container.innerHTML = `<div class="p-4 text-red-500">Error rendering diagram: ${error.message || "Invalid diagram syntax"}</div>`;
      });
    } catch (error) {
      console.error("Mermaid render error:", error);
      container.innerHTML = `<div class="p-4 text-red-500">Error rendering diagram: ${error instanceof Error ? error.message : "Invalid diagram syntax"}</div>`;
    }
  }, [content, theme]);

  return (
    <div
      id="preview"
      ref={containerRef}
      className="w-full h-full flex items-center justify-center p-4 bg-background"
    />
  );
}