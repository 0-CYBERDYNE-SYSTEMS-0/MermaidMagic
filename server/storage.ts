import { diagrams, type Diagram, type InsertDiagram } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getDiagrams(): Promise<Diagram[]>;
  getDiagram(id: number): Promise<Diagram | undefined>;
  createDiagram(diagram: InsertDiagram): Promise<Diagram>;
  updateDiagram(id: number, diagram: InsertDiagram): Promise<Diagram | undefined>;
  deleteDiagram(id: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getDiagrams(): Promise<Diagram[]> {
    return await db.select().from(diagrams);
  }

  async getDiagram(id: number): Promise<Diagram | undefined> {
    const [diagram] = await db.select().from(diagrams).where(eq(diagrams.id, id));
    return diagram;
  }

  async createDiagram(insertDiagram: InsertDiagram): Promise<Diagram> {
    const [diagram] = await db
      .insert(diagrams)
      .values(insertDiagram)
      .returning();
    return diagram;
  }

  async updateDiagram(id: number, diagram: InsertDiagram): Promise<Diagram | undefined> {
    const [updated] = await db
      .update(diagrams)
      .set({ ...diagram, lastModified: new Date() })
      .where(eq(diagrams.id, id))
      .returning();
    return updated;
  }

  async deleteDiagram(id: number): Promise<boolean> {
    const [deleted] = await db
      .delete(diagrams)
      .where(eq(diagrams.id, id))
      .returning();
    return !!deleted;
  }
}

export const storage = new DatabaseStorage();