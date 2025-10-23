/**
 * API Key Management for Aurora
 * 
 * This module handles API keys for AI services. 
 * Keys are stored per-project in the database and provided by users through the Settings UI.
 * 
 * IMPORTANT: Never hardcode API keys or store them in environment variables 
 * for production builds. Users provide their own keys.
 */

import { ProjectService } from "./db";

export interface APIKeys {
  openai?: string;
  anthropic?: string;
  perplexity?: string;
  openrouter?: string;
}

/**
 * Get API keys for a specific project
 */
export async function getProjectAPIKeys(projectId: string): Promise<APIKeys> {
  const project = await ProjectService.getById(projectId);
  
  if (!project?.settings?.api_keys) {
    return {};
  }
  
  return project.settings.api_keys;
}

/**
 * Update API keys for a project
 */
export async function updateProjectAPIKeys(
  projectId: string,
  apiKeys: Partial<APIKeys>
): Promise<void> {
  const project = await ProjectService.getById(projectId);
  
  if (!project) {
    throw new Error("Project not found");
  }
  
  const currentSettings = project.settings || {};
  const currentApiKeys = currentSettings.api_keys || {};
  
  await ProjectService.update(projectId, {
    settings: {
      ...currentSettings,
      api_keys: {
        ...currentApiKeys,
        ...apiKeys,
      },
    },
  });
}

/**
 * Validate that an API key exists for a provider
 */
export async function validateAPIKey(
  projectId: string,
  provider: keyof APIKeys
): Promise<boolean> {
  const keys = await getProjectAPIKeys(projectId);
  const key = keys[provider];
  
  return Boolean(key && key.length > 0);
}

/**
 * Get the appropriate API key for the current model provider
 */
export async function getAPIKeyForProvider(
  projectId: string,
  provider: string
): Promise<string | undefined> {
  const keys = await getProjectAPIKeys(projectId);
  
  switch (provider.toLowerCase()) {
    case "openai":
      return keys.openai;
    case "anthropic":
      return keys.anthropic;
    case "perplexity":
      return keys.perplexity;
    case "openrouter":
      return keys.openrouter;
    default:
      return undefined;
  }
}

/**
 * Check if a provider has a valid API key configured
 * This is used to enable/disable features in the UI
 */
export async function isProviderConfigured(
  projectId: string,
  provider: keyof APIKeys
): Promise<boolean> {
  try {
    return await validateAPIKey(projectId, provider);
  } catch (error) {
    console.error("Error checking provider configuration:", error);
    return false;
  }
}

/**
 * Mask API key for display in UI (show first 7 chars and last 4)
 * Example: sk-proj-abc...xyz1
 */
export function maskAPIKey(key: string): string {
  if (!key || key.length < 12) {
    return "••••••••";
  }
  
  const start = key.substring(0, 7);
  const end = key.substring(key.length - 4);
  return `${start}...${end}`;
}

/**
 * Get all configured providers for a project
 */
export async function getConfiguredProviders(
  projectId: string
): Promise<Array<keyof APIKeys>> {
  const keys = await getProjectAPIKeys(projectId);
  const providers: Array<keyof APIKeys> = [];
  
  if (keys.openai) providers.push("openai");
  if (keys.anthropic) providers.push("anthropic");
  if (keys.perplexity) providers.push("perplexity");
  if (keys.openrouter) providers.push("openrouter");
  
  return providers;
}
