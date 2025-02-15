import { useEffect, useRef, useCallback } from "react";
import * as monaco from "monaco-editor";
import { useTheme } from "@/hooks/use-theme";
import editorWorker from "monaco-editor/esm/vs/editor/editor.worker?worker";

interface MonacoEditorProps {
  value: string;
  onChange: (value: string) => void;
}

// Initialize workers once, outside component
window.MonacoEnvironment = {
  getWorker() {
    return new editorWorker();
  }
};

// Register Mermaid language once
monaco.languages.register({ id: 'mermaid' });
monaco.languages.setMonarchTokensProvider('mermaid', {
  tokenizer: {
    root: [
      [/^(graph|flowchart|sequenceDiagram|classDiagram|stateDiagram|gantt|pie|erDiagram)\b/, "keyword"],
      [/[{}()\[\]]/, "delimiter"],
      [/-->|->|---|--/, "arrow"],
      [/"[^"]*"|'[^']*'/, "string"],
      [/\[[^\]]*\]/, "node"],
      [/\{[^}]*\}/, "node"],
      [/\([^)]*\)/, "node"],
      [/#[0-9a-fA-F]{6}/, "color"],
      [/\|[^|]*\|/, "label"],
      [/[A-Za-z][A-Za-z0-9_]*/, "identifier"],
    ]
  }
});

export function MonacoEditor({ value, onChange }: MonacoEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const editorInstance = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const { theme } = useTheme();
  const initialValueRef = useRef(value);

  const initializeEditor = useCallback(() => {
    if (!editorRef.current || editorInstance.current) return;

    const editor = monaco.editor.create(editorRef.current, {
      value: initialValueRef.current,
      language: 'mermaid',
      theme: theme === 'dark' ? 'vs-dark' : 'vs-light',
      minimap: { enabled: false },
      fontSize: 14,
      lineNumbers: 'on',
      renderWhitespace: 'none',
      scrollBeyondLastLine: false,
      wordWrap: 'on',
      automaticLayout: false,
      fixedOverflowWidgets: true,
    });

    editor.onDidChangeModelContent(() => {
      const newValue = editor.getValue();
      onChange(newValue);
    });

    const resizeObserver = new ResizeObserver(() => {
      requestAnimationFrame(() => {
        editor.layout();
      });
    });

    resizeObserver.observe(editorRef.current);
    editorInstance.current = editor;

    return () => {
      resizeObserver.disconnect();
      editor.dispose();
    };
  }, [onChange, theme]);

  useEffect(() => {
    const cleanup = initializeEditor();
    return () => cleanup?.();
  }, [initializeEditor]);

  useEffect(() => {
    if (editorInstance.current && value !== editorInstance.current.getValue()) {
      editorInstance.current.setValue(value);
    }
  }, [value]);

  useEffect(() => {
    monaco.editor.setTheme(theme === 'dark' ? 'vs-dark' : 'vs-light');
  }, [theme]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={editorRef} className="h-full w-full" />
    </div>
  );
}