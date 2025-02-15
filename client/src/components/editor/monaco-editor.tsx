import { useEffect, useRef, useLayoutEffect } from "react";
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
  const initializedRef = useRef(false);

  // Use useLayoutEffect to handle editor initialization before paint
  useLayoutEffect(() => {
    if (!editorRef.current || initializedRef.current) return;

    initializedRef.current = true;
    editorInstance.current = monaco.editor.create(editorRef.current, {
      value,
      language: 'mermaid',
      theme: theme === 'dark' ? 'vs-dark' : 'vs-light',
      automaticLayout: true,
      minimap: { enabled: false },
      fontSize: 14,
      lineNumbers: 'on',
      renderWhitespace: 'none',
      scrollBeyondLastLine: false,
      wordWrap: 'on',
      contextmenu: true,
      scrollbar: {
        vertical: 'visible',
        horizontal: 'visible'
      }
    });

    const disposable = editorInstance.current.onDidChangeModelContent(() => {
      const newValue = editorInstance.current?.getValue();
      if (newValue !== undefined) {
        onChange(newValue);
      }
    });

    return () => {
      disposable.dispose();
      if (editorInstance.current) {
        editorInstance.current.dispose();
        editorInstance.current = null;
        initializedRef.current = false;
      }
    };
  }, []);

  // Handle theme changes
  useEffect(() => {
    if (editorInstance.current) {
      monaco.editor.setTheme(theme === 'dark' ? 'vs-dark' : 'vs-light');
    }
  }, [theme]);

  // Handle value updates
  useEffect(() => {
    if (editorInstance.current && value !== editorInstance.current.getValue()) {
      editorInstance.current.setValue(value);
    }
  }, [value]);

  useEffect(() => {
    if (!editorRef.current) return;

    // Register completion provider
    monaco.languages.registerCompletionItemProvider('mermaid', {
      provideCompletionItems: (model, position) => {
        const suggestions = [
          {
            label: 'graph TD',
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: 'graph TD\n  A[Start] --> B[End]',
            documentation: 'Create a top-down graph'
          },
          {
            label: 'graph LR',
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: 'graph LR\n  A[Start] --> B[End]',
            documentation: 'Create a left-right graph'
          },
          {
            label: 'sequenceDiagram',
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: 'sequenceDiagram\n  Alice->>John: Hello\n  John-->>Alice: Hi',
            documentation: 'Create a sequence diagram'
          }
        ];
        return { suggestions };
      }
    });
  }, []);


  return (
    <div className="relative h-full w-full">
      <div ref={editorRef} className="h-full w-full" />
    </div>
  );
}