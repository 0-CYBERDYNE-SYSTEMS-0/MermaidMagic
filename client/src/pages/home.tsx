import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { MonacoEditor } from "@/components/editor/monaco-editor";
import { Preview } from "@/components/editor/preview";
import { Toolbar } from "@/components/editor/toolbar";
import { AIAssistant } from "@/components/editor/ai-assistant";
import { useState } from "react";

export default function Home() {
  const [content, setContent] = useState(
    `graph TD
    A[Start] --> B{Is it?}
    B -->|Yes| C[OK]
    C --> D[Rethink]
    D --> B
    B ---->|No| E[End]`
  );

  return (
    <div className="h-screen flex flex-col bg-background">
      <Toolbar content={content} />
      <ResizablePanelGroup direction="horizontal" className="flex-1">
        <ResizablePanel defaultSize={50}>
          <div className="h-full flex flex-col">
            <MonacoEditor value={content} onChange={setContent} />
            <AIAssistant onApplySuggestion={setContent} />
          </div>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={50}>
          <Preview content={content} />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}