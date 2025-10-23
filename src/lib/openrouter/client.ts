import { createOpenAI } from "@ai-sdk/openai";

export interface OpenRouterModel {
  id: string;
  name: string;
  created: number;
  description: string;
  context_length: number;
  pricing: {
    prompt: string;
    completion: string;
  };
  top_provider: {
    context_length: number;
    max_completion_tokens: number;
    is_moderated: boolean;
  };
  architecture: {
    modality: string;
    tokenizer: string;
    instruct_type: string | null;
  };
}

export interface OpenRouterModelsResponse {
  data: OpenRouterModel[];
}

/**
 * Fetch available models from OpenRouter
 */
export async function fetchOpenRouterModels(
  apiKey: string
): Promise<OpenRouterModel[]> {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/models", {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch models: ${response.statusText}`);
    }

    const data: OpenRouterModelsResponse = await response.json();
    return data.data;
  } catch (error) {
    console.error("Error fetching OpenRouter models:", error);
    throw error;
  }
}

/**
 * Create an OpenRouter provider for use with Vercel AI SDK
 */
export function createOpenRouterProvider(apiKey: string, model: string) {
  return createOpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: apiKey,
    headers: {
      "HTTP-Referer": "https://aurora-app.com",
      "X-Title": "Aurora AI Project Manager",
    },
  })(model);
}

/**
 * Validate OpenRouter API key
 */
export async function validateOpenRouterKey(apiKey: string): Promise<boolean> {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/auth/key", {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    return response.ok;
  } catch (error) {
    console.error("Error validating OpenRouter key:", error);
    return false;
  }
}

/**
 * Group models by provider
 */
export function groupModelsByProvider(models: OpenRouterModel[]) {
  const grouped: Record<string, OpenRouterModel[]> = {};

  models.forEach((model) => {
    const provider = model.id.split("/")[0];
    if (!grouped[provider]) {
      grouped[provider] = [];
    }
    grouped[provider].push(model);
  });

  return grouped;
}

/**
 * Filter models by capability
 */
export function filterModelsByCapability(
  models: OpenRouterModel[],
  capability: "chat" | "code" | "vision" | "function-calling"
) {
  // This is a simple filter - you might want to enhance this
  // based on model metadata or tags from OpenRouter
  return models.filter((model) => {
    const modelId = model.id.toLowerCase();
    const description = model.description.toLowerCase();

    switch (capability) {
      case "chat":
        return true; // All models support chat
      case "code":
        return (
          modelId.includes("code") ||
          modelId.includes("codellama") ||
          description.includes("code")
        );
      case "vision":
        return (
          model.architecture.modality === "multimodal" ||
          modelId.includes("vision") ||
          description.includes("vision")
        );
      case "function-calling":
        return (
          modelId.includes("gpt-4") ||
          modelId.includes("claude") ||
          modelId.includes("gemini")
        );
      default:
        return true;
    }
  });
}
