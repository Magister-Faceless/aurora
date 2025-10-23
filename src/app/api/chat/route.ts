import { streamText } from "ai";
import { createOpenRouterProvider } from "@/lib/openrouter/client";
import { ToolRegistry } from "@/lib/tools/tool-registry";
import { dbService } from "@/lib/db/db-service";
import { getAllToolsForProject } from "@/lib/tools/tool-implementations";

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { messages, projectId } = await req.json();

    if (!projectId) {
      return new Response(
        JSON.stringify({ error: "Project ID is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Get project from database
    const project = await dbService.getProject(projectId);
    if (!project) {
      return new Response(
        JSON.stringify({ error: "Project not found" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    // Get orchestrator agent configuration from database
    const agentConfigs = await dbService.getAgentConfigs(projectId);
    const orchestratorConfig = agentConfigs.find((c) => c.type === "orchestrator") || {
      id: "agent_main",
      project_id: projectId || "default",
      name: "Main Orchestrator",
      type: "orchestrator" as const,
      provider: "openrouter",
      model: "anthropic/claude-3.5-sonnet",
      settings: {
        temperature: 0.7,
        max_tokens: 4000,
        system_prompt: `You are Aurora, an intelligent AI project management assistant.
You help users manage their projects by:
- Creating and editing files
- Organizing project structure
- Providing coding assistance
- Managing tasks and plans
- Answering questions about the project

You have access to tools to interact with the project files and structure.
You can also delegate specialized tasks to subagents when needed.
Be helpful, concise, and proactive in suggesting improvements.`,
      },
      selected_tools: [
        "read_file",
        "write_file",
        "create_file",
        "list_files",
        "write_context_note",
        "read_context_notes",
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Get API key from database or environment
    const apiKeys = await dbService.getAPIKeys(projectId);
    const openrouterKey = apiKeys.find((k) => k.provider === "openrouter");
    const apiKey = openrouterKey?.encrypted_key || process.env.OPENROUTER_API_KEY || "";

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

    // Get real tools for this project
    const tools = getAllToolsForProject(projectId, project.root_path);

    // Create model provider
    const model = createOpenRouterProvider(apiKey, orchestratorConfig.model);

    const result = streamText({
      model,
      system: orchestratorConfig.settings.system_prompt,
      messages,
      tools,
      maxSteps: 10,
      temperature: orchestratorConfig.settings.temperature,
      maxTokens: orchestratorConfig.settings.max_tokens,
    });

    return result.toDataStreamResponse();
  } catch (error) {
    console.error("Chat API error:", error);
    return new Response(
      JSON.stringify({
        error: "Failed to process chat request",
        details: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
