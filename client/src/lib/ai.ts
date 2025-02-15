import { apiRequest } from "./queryClient";

export async function generateDiagram(prompt: string): Promise<string> {
  const res = await apiRequest("POST", "/api/ai/assist", { prompt });
  const data = await res.json();
  return data.content;
}
