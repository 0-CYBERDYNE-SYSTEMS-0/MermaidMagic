(?:mermaid)?\s*)/m, '')  // Remove opening ```mermaid or just ```
    .replace(/```\s*$/m, '')                 // Remove closing ```
    .replace(/^```\s*$/gm, '')               // Remove any stray ``` markers
    .trim();
}

// Type-safe request handlers
export async function registerRoutes(app: Express) {
  // Get all diagrams
  app.get("/api/diagrams", async (_req: Request, res: Response) => {
    try {
      const diagrams = await storage.getDiagrams();
      res.json(diagrams);
    } catch (error) {
      console.error("Error fetching diagrams:", error);
      res.status(500).json({ message: "Failed to fetch diagrams" });
    }
  });

  // Get single diagram
  app.get("/api/diagrams/:id", async (req: Request, res: Response) => {
    try {
      const diagram = await storage.getDiagram(Number(req.params.id));
      if (!diagram) {
        res.status(404).json({ message: "Diagram not found" });
        return;
      }
      res.json(diagram);
    } catch (error) {
      console.error("Error fetching diagram:", error);
      res.status(500).json({ message: "Failed to fetch diagram" });
    }
  });

  // Create new diagram
  app.post("/api/diagrams", async (req: Request, res: Response) => {
    try {
      const parsed = insertDiagramSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          message: "Invalid diagram data",
          errors: parsed.error.errors
        });
        return;
      }
      const diagram = await storage.createDiagram(parsed.data);
      res.status(201).json(diagram);
    } catch (error) {
      console.error("Error creating diagram:", error);
      res.status(500).json({ message: "Failed to create diagram" });
    }
  });

  // Update existing diagram
  app.put("/api/diagrams/:id", async (req: Request, res: Response) => {
    try {
      const parsed = insertDiagramSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          message: "Invalid diagram data",
          errors: parsed.error.errors
        });
        return;
      }
      const diagram = await storage.updateDiagram(Number(req.params.id), parsed.data);
      if (!diagram) {
        res.status(404).json({ message: "Diagram not found" });
        return;
      }
      res.json(diagram);
    } catch (error) {
      console.error("Error updating diagram:", error);
      res.status(500).json({ message: "Failed to update diagram" });
    }
  });

  // Delete diagram
  app.delete("/api/diagrams/:id", async (req: Request, res: Response) => {
    try {
      const success = await storage.deleteDiagram(Number(req.params.id));
      if (!success) {
        res.status(404).json({ message: "Diagram not found" });
        return;
      }
      res.status(204).end();
    } catch (error) {
      console.error("Error deleting diagram:", error);
      res.status(500).json({ message: "Failed to delete diagram" });
    }
  });

  // AI assistance endpoint
  const aiPromptSchema = z.object({
    prompt: z.string().min(1, "Prompt is required")
  });

  app.post("/api/ai/assist", async (req: Request, res: Response) => {
    try {
      const parsed = aiPromptSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          message: "Invalid prompt data",
          errors: parsed.error.errors
        });
        return;
      }

      const completion = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are an expert at creating Mermaid diagrams. Generate or modify Mermaid syntax based on the user's request. Return only valid Mermaid syntax without any additional text or explanation. Always wrap the diagram with ```mermaid and