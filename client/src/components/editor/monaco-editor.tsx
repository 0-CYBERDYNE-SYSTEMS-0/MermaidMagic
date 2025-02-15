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
          ],
        },
      });

      editor.current = monaco.editor.create(editorRef.current, {
        value,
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
        lightbulb: {
          enabled: true
        }
      });

      editor.current.onDidChangeModelContent(() => {
        const newValue = editor.current?.getValue() ?? "";
        onChange(newValue);
        validateSyntax(newValue);
      });
    }

    return () => {
      editor.current?.dispose();
    };
  }, []);

  useEffect(() => {
    if (editor.current && value !== editor.current.getValue()) {
      editor.current.setValue(value);
      validateSyntax(value);
    }
  }, [value]);

  const validateSyntax = async (content: string) => {
    if (!editor.current) return;

    try {
      // Clear previous decorations
      decorations.current = editor.current.deltaDecorations(decorations.current, []);
      await mermaid.parse(content);
    } catch (error) {
      if (error instanceof Error) {
        // Extract line number from error message if available
        const lineMatch = error.message.match(/line (\d+)/i);
        const lineNumber = lineMatch ? parseInt(lineMatch[1], 10) : 1;

        // Add error decoration
        decorations.current = editor.current.deltaDecorations(decorations.current, [{
          range: new monaco.Range(lineNumber, 1, lineNumber, 1),
          options: {
            isWholeLine: true,
            className: 'errorLine',
            glyphMarginClassName: 'errorGlyph',
            glyphMarginHoverMessage: { value: error.message }
          }
        }]);
      }
    }
  };

  return (
    <div className="relative h-full">
      <style>{`
        .errorLine {
          background-color: rgba(255, 0, 0, 0.1);
          border-left: 3px solid red;
        }
        .errorGlyph {
          background-color: red;
          border-radius: 50%;
          margin-left: 5px;
        }
      `}</style>
      <div ref={editorRef} className="h-full w-full" />
    </div>
  );
}