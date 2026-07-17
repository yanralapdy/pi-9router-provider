import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

// 9Router: local OpenAI-compatible AI router (https://github.com/decolua/9router).
// Dynamically fetches your connected models at startup. If you connect a new provider
// in the 9router dashboard, just `/reload` in pi to auto-discover the new models.
const NINEROUTER_KEY = "[REDACTED]";
const BASE_URL = "http://127.0.0.1:20128/v1";

export default async function (pi: ExtensionAPI) {
  try {
    // Fetch live catalog of connected models
    const res = await fetch(`${BASE_URL}/models`, {
      headers: { "Authorization": `Bearer ${NINEROUTER_KEY}` }
    });
    
    if (!res.ok) {
      throw new Error(`9router API returned ${res.status}`);
    }

    const json = await res.json();
    const rawModels = json.data || [];

    // Map to pi's expected model format
    const mappedModels = rawModels.map((m: any) => ({
      id: m.id,
      name: `9R · ${m.id}`,
      // 9router provides thinking capability, default to false if missing
      reasoning: m.capabilities?.thinking === true || m.id.includes("thinking") || m.id.includes("reasoning"),
      input: ["text"],
      // Setting safe defaults (128k context is standard safe floor for modern models)
      contextWindow: 128000,
      maxTokens: 32768,
      cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }
    }));

    pi.registerProvider("9router", {
      name: "9Router (local)",
      baseUrl: BASE_URL,
      apiKey: NINEROUTER_KEY,
      api: "openai-completions",
      models: mappedModels,
    });
  } catch (err) {
    console.error("[9router] Failed to fetch models from 9router:", err);
  }
}
