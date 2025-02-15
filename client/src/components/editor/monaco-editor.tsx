import { useEffect, useRef, useState } from "react";
import * as monaco from "monaco-editor";
import { loader } from "@monaco-editor/react";
import { useTheme } from "@/hooks/use-theme";

interface MonacoEditorProps {
  value: string;
  onChange: (value: string) => void;
}

// Configure Monaco Editor with public workers
loader.config({
  paths: {
    vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs'
  },
  'vs/nls': {
    availableLanguages: {}
  }
});

self.MonacoEnvironment = {
  getWorker(_moduleId: string, label: string) {
    const getWorkerPath = (label: string) => {
      switch (label) {
        case 'json':
          return 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs/language/json/json.worker.js';
        case 'css':
        case 'scss':
        case 'less':
          return 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs/language/css/css.worker.js';
        case 'html':
        case 'handlebars':
        case 'razor':
          return 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs/language/html/html.worker.js';
        case 'typescript':
        case 'javascript':
          return 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs/language/typescript/ts.worker.js';
        default:
          return 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs/editor/editor.worker.js';
      }
    };
    return new Worker(getWorkerPath(label), { type: 'module' });
  }
};

export function MonacoEditor({ value, onChange }: MonacoEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const editorInstance = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const { theme } = useTheme();
  const [isEditorReady, setIsEditorReady] = useState(false);

  // Configure Mermaid language
  useEffect(() => {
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
        ],
      },
    });
  }, []);

  // Initialize editor
  useEffect(() => {
    if (editorRef.current && !editorInstance.current) {
      try {
        editorInstance.current = monaco.editor.create(editorRef.current, {
          value,
          language: 'mermaid',
          theme: theme === 'dark' ? 'vs-dark' : 'vs-light',
          fontSize: 14,
          fontFamily: 'JetBrains Mono, monospace',
          minimap: { enabled: false },
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          renderWhitespace: 'all',
          tabSize: 2,
          glyphMargin: true,
          wordWrap: 'on',
          wrappingStrategy: 'advanced',
        });

        editorInstance.current.onDidChangeModelContent(() => {
          const newValue = editorInstance.current?.getValue();
          if (newValue !== undefined) {
            onChange(newValue);
          }
        });

        setIsEditorReady(true);
      } catch (error) {
        console.error("Monaco editor initialization error:", error);
        setIsEditorReady(false);
      }
    }

    return () => {
      if (editorInstance.current) {
        editorInstance.current.dispose();
        editorInstance.current = null;
      }
    };
  }, [value, onChange]);

  // Update theme
  useEffect(() => {
    if (editorInstance.current) {
      monaco.editor.setTheme(theme === 'dark' ? 'vs-dark' : 'vs-light');
    }
  }, [theme]);

  // Register Mermaid snippets
  useEffect(() => {
    if (isEditorReady) {
      monaco.languages.registerCompletionItemProvider('mermaid', {
        provideCompletionItems: (model, position) => {
          const word = model.getWordUntilPosition(position);
          const range = {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: word.startColumn,
            endColumn: word.endColumn
          };

          const suggestions = [
            {
              label: 'graph TD',
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText: 'graph TD\n  A[Start] --> B[End]',
              documentation: 'Create a top-down graph',
              range
            },
            {
              label: 'graph LR',
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText: 'graph LR\n  A[Start] --> B[End]',
              documentation: 'Create a left-right graph',
              range
            },
            {
              label: 'sequenceDiagram',
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText: 'sequenceDiagram\n  Alice->>John: Hello John, how are you?\n  John-->>Alice: Great!',
              documentation: 'Create a sequence diagram',
              range
            }
          ];

          return { suggestions };
        }
      });
    }
  }, [isEditorReady]);

  return (
    <div className="relative h-full">
      <div ref={editorRef} className="h-full w-full" />
    </div>
  );
}