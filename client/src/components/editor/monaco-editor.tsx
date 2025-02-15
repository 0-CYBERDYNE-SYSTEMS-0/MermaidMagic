import { useEffect, useRef } from "react";
import * as monaco from "monaco-editor";
import mermaid from "mermaid";

interface MonacoEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function MonacoEditor({ value, onChange }: MonacoEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const editor = useRef<monaco.editor.IStandaloneCodeEditor>();
  const decorations = useRef<string[]>([]);

  useEffect(() => {
    if (editorRef.current && !editor.current) {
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
        theme: "vs-dark",
        fontSize: 14,
        fontFamily: "JetBrains Mono",
        minimap: { enabled: false },
        lineNumbers: "on",
        scrollBeyondLastLine: false,
        automaticLayout: true,
        renderWhitespace: "all",
        tabSize: 2,
        glyphMargin: true,
        wordWrap: "on",
        wrappingStrategy: "advanced",
        snippetSuggestions: "top",
        suggest: {
          showKeywords: true,
        },
      });

      editor.current.onDidChangeModelContent(() => {
        const newValue = editor.current?.getValue() ?? "";
        onChange(newValue);
      });

      // Add some basic snippets
      monaco.languages.registerCompletionItemProvider('mermaid', {
        provideCompletionItems: () => {
          return {
            suggestions: [
              {
                label: 'graph TD',
                kind: monaco.languages.CompletionItemKind.Snippet,
                insertText: 'graph TD\n  A[Start] --> B[End]',
                documentation: 'Create a top-down graph',
              },
              {
                label: 'graph LR',
                kind: monaco.languages.CompletionItemKind.Snippet,
                insertText: 'graph LR\n  A[Start] --> B[End]',
                documentation: 'Create a left-right graph',
              },
            ],
          };
        },
      });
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