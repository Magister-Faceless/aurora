import { streamText } from "ai";
import { createOpenRouterProvider } from "@/lib/openrouter/client";
import { decryptAPIKey } from "@/lib/crypto/encryption";
import { ToolRegistry } from "@/lib/tools/tool-registry";

/**
 * Direct chat with a specific subagent
 * This allows users to have conversations directly with subagents
 * without going through the orchestrator
 */
export async function POST(
  req: Request,
  { params }: { params: { subagentId: string } }
) {
  try {
    const { messages, projectId } = await req.json();
    const { subagentId } = params;

    // TODO: Get subagent configuration from database
    // For now, using mock data
    const subagentConfig = {
      id: subagentId,
      project_id: projectId,
      name: "Code Analysis Expert",
      type: "subagent" as const,
      provider: "openrouter",
      model: "anthropic/claude-3.5-sonnet",
      settings: {
        temperature: 0.7,
        max_tokens: 4000,
        system_prompt: "You are a code analysis expert specializing in finding bugs and security issues.",
      },
      selected_tools: ["read_file", "write_file"],
      enabled: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Check if subagent is enabled
    if (!subagentConfig.enabled) {
      return new Response(
        JSON.stringify({
          error: "This subagent is currently disabled",
        }),
        {
          status: 403,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // TODO: Get API key from database
    const apiKey = process.env.OPENROUTER_API_KEY || "";
    
    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error: "OpenRouter API key not configured",
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Get tools for this subagent
    const toolRegistry = ToolRegistry.getInstance();
    const tools = await toolRegistry.getToolsForAgent(
      subagentConfig,
      [], // No subagents for subagents (they can't delegate)
      [], // TODO: Load custom tools from database
      apiKey
    );

    // Create model provider
    const model = createOpenRouterProvider(apiKey, subagentConfig.model);

    // Stream response from subagent
    const result = streamText({
      model,
      system: subagentConfig.settings.system_prompt,
      messages,
      tools,
      maxSteps: 10, // Allow subagent to use multiple tool calls
      temperature: subagentConfig.settings.temperature,
      maxTokens: subagentConfig.settings.max_tokens,
    });

    return result.toDataStreamResponse();
  } catch (error) {
    console.error("Subagent chat error:", error);
    return new Response(
      JSON.stringify({
        error: "Failed to process subagent chat",
        details: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
