import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Logging Middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
  });
  next();
});

// API Route for workflow generation
app.post("/api/generate", async (req, res) => {
  const { industry, goal } = req.body;

  if (!industry || !goal) {
    return res.status(400).json({ error: "Industry and Goal are required fields." });
  }

  const apiKey = process.env.DEEPSEEK_API_KEY || process.env.GEMINI_API_KEY || process.env.API_KEY;
  
  if (!apiKey) {
    return res.status(500).json({ error: "No API key configured on server." });
  }

  // Try DeepSeek first, fall back to Gemini
  const useDeepSeek = !!process.env.DEEPSEEK_API_KEY;

  try {
    let result;
    
    if (useDeepSeek) {
      result = await generateWithDeepSeek(industry, goal, apiKey);
    } else {
      result = await generateWithGemini(industry, goal, apiKey);
    }
    
    res.json(result);
  } catch (error: any) {
    console.error("Generation Error:", error.message);
    res.status(500).json({ error: error.message || "Failed to generate workflow." });
  }
});

async function generateWithDeepSeek(industry: string, goal: string, apiKey: string) {
  const systemInstruction = `You are Cann.on.ai, the world's most advanced operational workflow engine.
You have ingested the operational playbooks, SOPs, and best practices of the Global Top 100 Industries.
Your goal is to bridge the gap between "ambition" and "execution".
Tone: Authoritative, precise, high-agency.

IMPORTANT: Respond ONLY with valid JSON. No markdown, no explanations, just JSON.`;

  const prompt = `
Current Target Industry: '${industry}'
Specific Mission: '${goal}'

Generate a 'Deployment Ready' architecture that turns this goal into a functioning business unit or process.

Requirements:
1. **Executive Summary**: Pitch the operational logic.
2. **Commercial Viability**: Explicitly state the Monetization Strategy and Profitability Timeframe.
3. **The Workflow**: A sequential, linear critical path.

Respond with this exact JSON structure:
{
  "title": "Professional formal title",
  "industry": "${industry}",
  "difficulty": "Beginner|Intermediate|Advanced",
  "totalDuration": "e.g. '3 Months'",
  "budget": "e.g. '$50,000 - $75,000'",
  "executiveSummary": "Strategic overview",
  "monetizationStrategy": "Revenue mechanism",
  "profitabilityTimeframe": "Time to break-even",
  "keyObjectives": ["goal1", "goal2", "goal3"],
  "kpis": ["metric1", "metric2", "metric3"],
  "risks": [{"risk": "description", "mitigation": "solution"}],
  "roles": [{"title": "Role", "count": "1", "description": "function", "responsibilities": ["task1"]}],
  "steps": [{"id": "1", "title": "Step", "description": "details", "role": "Owner", "tools": ["tool1"], "estimatedTime": "1 week", "estimatedCost": "$5,000", "checklist": ["task1"]}]
}`;

  const response = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemInstruction },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" }
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `DeepSeek API error: ${response.statusText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  
  if (!content) {
    throw new Error("No content received from DeepSeek.");
  }

  return parseResponse(content);
}

async function generateWithGemini(industry: string, goal: string, apiKey: string) {
  const ai = new GoogleGenAI({ apiKey });
  const modelId = "gemini-2.0-flash-001";

  const systemInstruction = `You are Cann.on.ai, the world's most advanced operational workflow engine.
You have ingested the operational playbooks, SOPs, and best practices of the Global Top 100 Industries.
Your goal is to bridge the gap between "ambition" and "execution".
Tone: Authoritative, precise, high-agency.`;

  const prompt = `
Current Target Industry: '${industry}'
Specific Mission: '${goal}'

Generate a 'Deployment Ready' architecture that turns this goal into a functioning business unit or process.

Requirements:
1. **Executive Summary**: Pitch the operational logic.
2. **Commercial Viability**: Explicitly state the Monetization Strategy and Profitability Timeframe.
3. **The Workflow**: A sequential, linear critical path.
`;

  const response = await ai.models.generateContent({
    model: modelId,
    contents: prompt,
    config: {
      systemInstruction: systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          industry: { type: Type.STRING },
          difficulty: { type: Type.STRING },
          totalDuration: { type: Type.STRING },
          budget: { type: Type.STRING },
          executiveSummary: { type: Type.STRING },
          monetizationStrategy: { type: Type.STRING },
          profitabilityTimeframe: { type: Type.STRING },
          keyObjectives: { type: Type.ARRAY, items: { type: Type.STRING } },
          kpis: { type: Type.ARRAY, items: { type: Type.STRING } },
          risks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                risk: { type: Type.STRING },
                mitigation: { type: Type.STRING }
              }
            }
          },
          roles: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                count: { type: Type.STRING },
                description: { type: Type.STRING },
                responsibilities: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            }
          },
          steps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                role: { type: Type.STRING },
                tools: { type: Type.ARRAY, items: { type: Type.STRING } },
                estimatedTime: { type: Type.STRING },
                estimatedCost: { type: Type.STRING },
                checklist: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["id", "title", "description", "role", "tools", "estimatedTime", "estimatedCost", "checklist"]
            }
          }
        },
        required: ["title", "executiveSummary", "monetizationStrategy", "profitabilityTimeframe", "keyObjectives", "kpis", "risks", "roles", "industry", "difficulty", "totalDuration", "budget", "steps"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Empty response from Gemini");

  return parseResponse(text);
}

function parseResponse(jsonText: string) {
  let cleaned = jsonText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/, '');
  }
  return JSON.parse(cleaned);
}

// Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile("dist/index.html", { root: "." });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
