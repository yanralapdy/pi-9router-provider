import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

type RouterModel = {
  id: string;
  capabilities?: {
    thinking?: boolean;
  };
};

// 9Router: local OpenAI-compatible AI router (https://github.com/decolua/9router).
// Dynamically fetches your connected models at startup. If you connect a new provider
// in the 9router dashboard, just `/reload` in pi to auto-discover the new models.
const NINEROUTER_KEY = process.env.NINEROUTER_KEY ?? process.env.PI_9ROUTER_KEY;
const BASE_URL = process.env.NINEROUTER_URL ?? process.env.PI_9ROUTER_URL ?? "http://127.0.0.1:20128/v1";

export function mapRouterModels(rawModels: RouterModel[]) {
  return rawModels.map((m) => {
    let contextWindow = 128000;
    let maxTokens = 32768;

    if (m.id.includes("gemini-3.1-pro")) {
      contextWindow = 1000000;
      maxTokens = 65536;
    } else if (m.id.includes("gemini")) {
      contextWindow = 2000000;
      maxTokens = m.id.includes("thinking") ? 32768 : 8192;
    } else if (m.id.includes("qwen-3.7-max")) {
      contextWindow = 1000000;
      maxTokens = 32768;
    } else if (m.id.includes("mimo-v2.5-pro") || m.id.includes("mimo")) {
      contextWindow = 1100000;
      maxTokens = 1000000;
    } else if (m.id.includes("gpt-5.6")) {
      contextWindow = 1050000;
      maxTokens = 128000;
    } else if (m.id.includes("claude")) {
      contextWindow = 2000000;
      maxTokens = 8192;
    } else if (m.id.includes("gpt-5")) {
      contextWindow = 200000;
      maxTokens = 32768;
    } else if (m.id.includes("o1") || m.id.includes("o3")) {
      contextWindow = 128000;
      maxTokens = 100000;
    } else if (m.id.includes("deepseek")) {
      contextWindow = 1000000;
      maxTokens = 32768;
    }

    return {
      id: m.id,
      name: `9R · ${m.id}`,
      reasoning: m.capabilities?.thinking === true || m.id.includes("thinking") || m.id.includes("reasoning"),
      input: ["text"],
      contextWindow,
      maxTokens,
      cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
    };
  });
}

export default async function (pi: ExtensionAPI) {
  if (!NINEROUTER_KEY) {
    console.warn("[9router] NINEROUTER_KEY is not set; skipping provider registration");
    return;
  }

  try {
    const res = await fetch(`${BASE_URL}/models`, {
      headers: { Authorization: `Bearer ${NINEROUTER_KEY}` },
    });

    if (!res.ok) {
      throw new Error(`9router API returned ${res.status}`);
    }

    const json = (await res.json()) as { data?: RouterModel[] };
    const mappedModels = mapRouterModels(Array.isArray(json.data) ? json.data : []);

    if (mappedModels.length === 0) {
      console.warn("[9router] 9router returned no models; skipping provider registration");
      return;
    }

    pi.registerProvider("9router", {
      name: "9Router (local)",
      baseUrl: BASE_URL,
      apiKey: NINEROUTER_KEY,
      api: "openai-completions",
      models: mappedModels,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`[9router] 9router unavailable at ${BASE_URL}; start it and /reload to register models (${message})`);
  }
}
