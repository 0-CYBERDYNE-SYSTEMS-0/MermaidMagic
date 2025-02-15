import { useEffect, useRef } from "react";
import * as monaco from "monaco-editor";
import { loader } from "@monaco-editor/react";

interface MonacoEditorProps {
  value: string;
  onChange: (value: string) => void;
}

// Configure Monaco Editor workers
loader.config({
  paths: {
    vs: '/monaco-editor/min/vs'
  }
});

// Properly configure worker paths
self.MonacoEnvironment = {
  getWorkerUrl: function (_moduleId: string, label: string) {
    if (label === 'typescript' || label === 'javascript') {
      return '/monaco-editor/min/vs/language/typescript/ts.worker.js';
    }
    return '/monaco-editor/min/vs/editor/editor.worker.js';
  },
};

export function MonacoEditor({ value, onChange }: MonacoEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const editor = useRef<monaco.editor.IStandaloneCodeEditor>();

  useEffect(() => {
    if (editorRef.current && !editor.current) {
      try {
        // Register Mermaid language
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

        editor.current = monaco.editor.create(editorRef.current, {
          value: value,
          language: 'mermaid',
          theme: document.documentElement.classList.contains('dark') ? "vs-dark" : "vs-light",
          fontSize: 14,
          fontFamily: "JetBrains Mono, monospace",
          minimap: { enabled: false },
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          automaticLayout: true,
          renderWhitespace: "all",
          tabSize: 2,
          glyphMargin: true,
          wordWrap: "on",
          wrappingStrategy: "advanced",
        });

        editor.current.onDidChangeModelContent(() => {
          const newValue = editor.current?.getValue() ?? "";
          onChange(newValue);
        });

        // Add Mermaid snippets
        monaco.languages.registerCompletionItemProvider('mermaid', {
          provideCompletionItems: (model, position) => {
            const word = model.getWordUntilPosition(position);
            const range = {
              startLineNumber: position.lineNumber,
              endLineNumber: position.lineNumber,
              startColumn: word.startColumn,
              endColumn: word.endColumn
            };

            return {
              suggestions: [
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
              ],
            };
          },
        });
      } catch (error) {
        console.error("Monaco editor initialization error:", error);
      }
    }

    return () => {
      editor.current?.dispose();
    };
  }, []);

  useEffect(() => {
    if (editor.current && value !== editor.current.getValue()) {
      editor.current.setValue(value);
    }
  }, [value]);

  return (
    <div className="relative h-full">
      <div ref={editorRef} className="h-full w-full" />
    </div>
  );
}