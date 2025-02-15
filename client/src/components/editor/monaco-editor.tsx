
import { useEffect, useRef } from "react";
import * as monaco from "monaco-editor";
import { useTheme } from "@/hooks/use-theme";
import editorWorker from "monaco-editor/esm/vs/editor/editor.worker?worker";

interface MonacoEditorProps {
  value: string;
  onChange: (value: string) => void;
}

// Configure Monaco workers
self.MonacoEnvironment = {
  getWorker: function() {
    return new editorWorker();
  }
};

// Configure Mermaid language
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

  useEffect(() => {
    if (!editorRef.current) return;

    // Dispose previous instance
    if (editorInstance.current) {
      editorInstance.current.dispose();
    }

    try {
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
        },
        suggest: {
          showWords: false
        }
      });

      editorInstance.current.onDidChangeModelContent(() => {
        const newValue = editorInstance.current?.getValue();
        if (newValue !== undefined) {
          onChange(newValue);
        }
      });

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
    } catch (error) {
      console.error('Monaco editor initialization error:', error);
    }

    return () => {
      if (editorInstance.current) {
        editorInstance.current.dispose();
        editorInstance.current = null;
      }
    };
  }, [value, onChange, theme]);

  return (
    <div className="relative h-full">
      <div ref={editorRef} className="h-full w-full" />
    </div>
  );
}
