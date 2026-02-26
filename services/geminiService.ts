import { WorkflowData } from "../types";

export const generateWorkflow = async (industry: string, goal: string): Promise<WorkflowData> => {
  // Call backend proxy — API keys stay on server
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ industry, goal }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Server error: ${response.statusText}`);
  }

  return await response.json();
};
