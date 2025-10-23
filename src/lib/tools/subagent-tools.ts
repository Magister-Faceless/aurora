import { tool } from "ai";
import { z } from "zod";
import { generateText } from "ai";
import { AgentConfig } from "@/lib/db/schemas";
import { createOpenRouterProvider } from "@/lib/openrouter/client";
import { decryptAPIKey } from "@/lib/crypto/encryption";

/**
 * Create a tool that wraps a subagent
 * This allows the orchestrator to delegate tasks to specialized subagents
 */
export function createSubagentTool(
  subagent: AgentConfig,
  apiKey: string,
  getToolsForAgent: (toolIds: string[]) => Record<string, any>
) {
  // Create a dynamic tool based on subagent configuration
  return tool({
    description: `Delegate task to ${subagent.name}. ${subagent.settings.system_prompt?.substring(0, 200) || "Specialized subagent."}`,
    parameters: z.object({
      task: z.string().describe("The task to delegate to the subagent"),
      context: z.string().optional().describe("Additional context for the task"),
    }),
    execute: async ({ task, context }) => {
      try {
        // Get the subagent's tools
        const subagentTools = getToolsForAgent(subagent.selected_tools);

        // Create the model provider for the subagent
        const model = createOpenRouterProvider(apiKey, subagent.model);

        // Build the prompt for the subagent
        const prompt = context
          ? `${task}\n\nAdditional context: ${context}`
          : task;

        // Call the subagent
        const result = await generateText({
          model,
          system: subagent.settings.system_prompt,
          prompt,
          tools: subagentTools,
          maxSteps: 5, // Allow subagent to use multiple tool calls
          temperature: subagent.settings.temperature,
          maxTokens: subagent.settings.max_tokens,
        });

        return {
          success: true,
          result: result.text,
          subagent_used: subagent.name,
          model_used: subagent.model,
          steps_taken: result.steps?.length || 1,
          tool_calls: result.toolCalls?.length || 0,
        };
      } catch (error) {
        console.error(`Error executing subagent ${subagent.name}:`, error);
        return {
          success: false,
          error: `Failed to execute subagent: ${error instanceof Error ? error.message : "Unknown error"}`,
          subagent_used: subagent.name,
        };
      }
    },
  });
}

/**
 * Generate subagent tools for all enabled subagents in a project
 */
export async function generateSubagentTools(
  projectId: string,
  subagents: AgentConfig[],
  apiKey: string,
  getToolsForAgent: (toolIds: string[]) => Record<string, any>
): Promise<Record<string, any>> {
  const subagentTools: Record<string, any> = {};

  // Filter enabled subagents for this project
  const enabledSubagents = subagents.filter(
    (agent) =>
      agent.project_id === projectId &&
      agent.type === "subagent" &&
      (agent as any).enabled !== false
  );

  // Create a tool for each enabled subagent
  for (const subagent of enabledSubagents) {
    // Create a safe tool name (lowercase, no spaces)
    const toolName = `delegate_to_${subagent.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")}`;

    subagentTools[toolName] = createSubagentTool(
      subagent,
      apiKey,
      getToolsForAgent
    );
  }

  return subagentTools;
}

/**
 * Get a summary of available subagent tools
 */
export function getSubagentToolsSummary(subagents: AgentConfig[]): string {
  const enabledSubagents = subagents.filter(
    (agent) => agent.type === "subagent" && (agent as any).enabled !== false
  );

  if (enabledSubagents.length === 0) {
    return "No subagents are currently enabled.";
  }

  const summary = enabledSubagents
    .map((subagent) => {
      const toolName = `delegate_to_${subagent.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")}`;
      return `- ${toolName}: ${subagent.name} (${subagent.model})`;
    })
    .join("\n");

  return `Available subagents:\n${summary}`;
}
