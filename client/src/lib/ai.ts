import { apiRequest } from "./queryClient";

interface AIResponse {
  content: string;
}

export async function generateDiagram(prompt: string): Promise<string> {
  if (!prompt.trim()) {
    throw new Error("Prompt cannot be empty");
  }

  try {
    const response = await fetch('/api/ai/assist', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      throw new Error('Failed to generate diagram');
    }

    const data = await response.json() as AIResponse;

    if (!data.content) {
      throw new Error("Invalid response from AI service");
    }

    return data.content;
  } catch (error) {
    console.error("Error generating diagram:", error);
    throw error instanceof Error ? error : new Error("Failed to generate diagram");
  }
}