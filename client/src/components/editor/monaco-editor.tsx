import { useEffect, useRef } from "react";
import * as monaco from "monaco-editor";

interface MonacoEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function MonacoEditor({ value, onChange }: MonacoEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const editor = useRef<monaco.editor.IStandaloneCodeEditor>();

  useEffect(() => {
    if (editorRef.current && !editor.current) {
      editor.current = monaco.editor.create(editorRef.current, {
        value,
        language: "markdown",
        theme: "vs-dark",
        fontSize: 14,
        fontFamily: "JetBrains Mono",
        minimap: { enabled: false },
        lineNumbers: "on",
        scrollBeyondLastLine: false,
        automaticLayout: true,
      });

      editor.current.onDidChangeModelContent(() => {
        onChange(editor.current?.getValue() ?? "");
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

  return <div ref={editorRef} className="h-full w-full" />;
}
