import type { Express } from "express";
import { createServer } from "http";
import { storage } from "./storage";
import { insertDiagramSchema } from "@shared/schema";
import OpenAI from "openai";

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY is required");
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function registerRoutes(app: Express) {
  app.get("/api/diagrams", async (_req, res) => {
    try {
      const diagrams = await storage.getDiagrams();
      res.json(diagrams);
    } catch (error) {
      console.error("Error fetching diagrams:", error);
      res.status(500).json({ message: "Failed to fetch diagrams" });
    }
  });

  app.get("/api/diagrams/:id", async (req, res) => {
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

  app.post("/api/diagrams", async (req, res) => {
    try {
      const parsed = insertDiagramSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ message: "Invalid diagram data", errors: parsed.error.errors });
        return;
      }
      const diagram = await storage.createDiagram(parsed.data);
      res.json(diagram);
    } catch (error) {
      console.error("Error creating diagram:", error);
      res.status(500).json({ message: "Failed to create diagram" });
    }
  });

  app.put("/api/diagrams/:id", async (req, res) => {
    try {
      const parsed = insertDiagramSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ message: "Invalid diagram data", errors: parsed.error.errors });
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

  app.delete("/api/diagrams/:id", async (req, res) => {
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

  app.post("/api/ai/assist", async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) {
      res.status(400).json({ message: "Prompt is required" });
      return;
    }

    try {
      const response = await openai.chat.completions.create({
        model: "o3-mini",
        messages: [
          {
            role: "system",
            content: "You are an expert at creating optimized & robust Mermaid diagrams. Generate or modify Mermaid syntax based on the user's request. Return only valid Mermaid syntax without any additional text or explanation.",
          },
          { role: "user", content: prompt },
        ],
      });

      res.json({ content: response.choices[0].message.content });
    } catch (error) {
      console.error("Error generating diagram:", error);
      res.status(500).json({ message: "Failed to generate diagram" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}