import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download, Moon, Sun } from "lucide-react";
import { toPng } from "html-to-image";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/hooks/use-theme";

interface ToolbarProps {
  content: string;
}

export function Toolbar({ content }: ToolbarProps) {
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();

  const handleExport = async () => {
    const element = document.querySelector("#preview");
    if (!element || !(element instanceof HTMLElement)) {
      toast({
        title: "Export failed",
        description: "Preview element not found or is of invalid type",
        variant: "destructive",
      });
      return;
    }

    try {
      const dataUrl = await toPng(element);
      const link = document.createElement("a");
      link.download = "diagram.png";
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Export error:", err);
      toast({
        title: "Export failed",
        description: "Failed to export diagram. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="border-b rounded-none px-4 py-2 flex items-center justify-between">
      <h1 className="text-xl font-bold">Mermaid Editor</h1>
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
        <Button onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
      </div>
    </Card>
  );
}