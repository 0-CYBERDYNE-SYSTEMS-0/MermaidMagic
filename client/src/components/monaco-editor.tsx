
import { useEffect, useRef } from "react";
import * as monaco from "monaco-editor";
import { useTheme } from "@/hooks/use-theme";
import editorWorker from "monaco-editor/esm/vs/editor/editor.worker?worker";
import jsonWorker from "monaco-editor/esm/vs/language/json/json.worker?worker";

interface MonacoEditorProps {
  value: string;
  onChange: (value: string) => void;
}

// Configure Monaco workers
self.MonacoEnvironment = {
  getWorker(_, label) {
    switch (label) {
      case 'json':
        return new jsonWorker();
      default:
        return new editorWorker();
    }
  }
};

export function MonacoEditor({ value, onChange }: MonacoEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const editorInstance = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    if (editorRef.current && !editorInstance.current) {
      editorInstance.current = monaco.editor.create(editorRef.current, {
        value,
        language: 'mermaid',
        theme: theme === 'dark' ? 'vs-dark' : 'vs-light',
        automaticLayout: true,
        minimap: { enabled: false },
        fontSize: 14,
      });

      editorInstance.current.onDidChangeModelContent(() => {
        const newValue = editorInstance.current?.getValue();
        if (newValue !== undefined) {
          onChange(newValue);
        }
      });

      monaco.languages.register({ id: 'mermaid' });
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
  }, [value, onChange, theme]);

  useEffect(() => {
    if (editorInstance.current) {
      monaco.editor.setTheme(theme === 'dark' ? 'vs-dark' : 'vs-light');
    }
  }, [theme]);

  return (
    <div className="relative h-full">
      <div ref={editorRef} className="h-full w-full" />
    </div>
  );
}
