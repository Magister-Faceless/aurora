import { tool } from "ai";
import { z } from "zod";
import { AgentConfig, CustomTool } from "@/lib/db/schemas";
import { generateSubagentTools } from "./subagent-tools";

/**
 * Central tool registry that manages all tools:
 * - Built-in tools (file management, context, etc.)
 * - Custom tools (user-defined)
 * - Subagent tools (dynamically generated)
 */
export class ToolRegistry {
  private static instance: ToolRegistry;
  private builtinTools: Map<string, any> = new Map();
  private customTools: Map<string, any> = new Map();

  private constructor() {
    this.registerBuiltinTools();
  }

  static getInstance(): ToolRegistry {
    if (!ToolRegistry.instance) {
      ToolRegistry.instance = new ToolRegistry();
    }
    return ToolRegistry.instance;
  }

  /**
   * Register all built-in tools
   */
  private registerBuiltinTools() {
    // File Management Tools
    this.builtinTools.set(
      "read_file",
      tool({
        description: "Read the contents of a file in the project",
        parameters: z.object({
          file_id: z.string().describe("The ID of the file to read"),
        }),
        execute: async ({ file_id }) => {
          // TODO: Implement actual file reading
          return {
            success: true,
            content: `[File content for ${file_id}]`,
          };
        },
      })
    );

    this.builtinTools.set(
      "write_file",
      tool({
        description: "Write or update the contents of a file",
        parameters: z.object({
          file_id: z.string().describe("The ID of the file to write"),
          content: z.string().describe("The new content for the file"),
        }),
        execute: async ({ file_id, content }) => {
          // TODO: Implement actual file writing
          return {
            success: true,
            message: `File ${file_id} updated successfully`,
          };
        },
      })
    );

    this.builtinTools.set(
      "create_file",
      tool({
        description: "Create a new file in the project",
        parameters: z.object({
          name: z.string().describe("The name of the file including extension"),
          content: z.string().describe("The initial content of the file"),
          path: z.string().describe("The path where the file should be created"),
        }),
        execute: async ({ name, content, path }) => {
          // TODO: Implement actual file creation
          return {
            success: true,
            file_id: `file_${Date.now()}`,
            message: `File ${name} created at ${path}`,
          };
        },
      })
    );

    this.builtinTools.set(
      "list_files",
      tool({
        description: "List all files and folders in the project or a specific directory",
        parameters: z.object({
          path: z
            .string()
            .optional()
            .describe("The path to list files from (optional, defaults to root)"),
        }),
        execute: async ({ path }) => {
          // TODO: Implement actual file listing
          return {
            success: true,
            files: [
              { name: "index.ts", type: "file", path: "/src" },
              { name: "utils", type: "folder", path: "/src" },
            ],
          };
        },
      })
    );

    // Context Management Tools
    this.builtinTools.set(
      "write_context_note",
      tool({
        description: "Save important information to working memory for later reference",
        parameters: z.object({
          title: z.string().describe("A descriptive title for the note"),
          content: z.string().describe("The content to remember"),
          tags: z
            .array(z.string())
            .optional()
            .describe("Optional tags for categorization"),
        }),
        execute: async ({ title, content, tags }) => {
          // TODO: Implement actual context note storage
          return {
            success: true,
            note_id: `note_${Date.now()}`,
            message: `Context note "${title}" saved`,
          };
        },
      })
    );

    this.builtinTools.set(
      "read_context_notes",
      tool({
        description: "Read saved context notes",
        parameters: z.object({
          query: z
            .string()
            .optional()
            .describe("Optional search query to filter notes"),
        }),
        execute: async ({ query }) => {
          // TODO: Implement actual context note retrieval
          return {
            success: true,
            notes: [
              {
                id: "note_1",
                title: "Project Requirements",
                content: "Build a project management app...",
              },
            ],
          };
        },
      })
    );
  }

  /**
   * Register a custom tool created by the user
   */
  registerCustomTool(customTool: CustomTool) {
    try {
      // Build Zod schema from JSON schema
      const zodSchema = this.buildZodSchemaFromJSON(customTool.input_schema);

      // Create the tool
      const toolInstance = tool({
        description: customTool.description,
        parameters: zodSchema,
        execute: async (input) => {
          // Execute user-defined code
          return await this.executeCustomToolCode(
            customTool.execution_code,
            input
          );
        },
      });

      this.customTools.set(customTool.name, toolInstance);
    } catch (error) {
      console.error(`Failed to register custom tool ${customTool.name}:`, error);
    }
  }

  /**
   * Build Zod schema from JSON schema definition
   */
  private buildZodSchemaFromJSON(schemaJSON: any): z.ZodObject<any> {
    const shape: Record<string, z.ZodTypeAny> = {};

    for (const [key, value] of Object.entries(schemaJSON)) {
      const field = value as any;
      let zodType: z.ZodTypeAny;

      switch (field.type) {
        case "string":
          zodType = z.string();
          break;
        case "number":
          zodType = z.number();
          break;
        case "boolean":
          zodType = z.boolean();
          break;
        case "array":
          zodType = z.array(z.any());
          break;
        case "object":
          zodType = z.record(z.any());
          break;
        default:
          zodType = z.any();
      }

      if (field.description) {
        zodType = zodType.describe(field.description);
      }

      if (field.optional) {
        zodType = zodType.optional();
      }

      shape[key] = zodType;
    }

    return z.object(shape);
  }

  /**
   * Execute custom tool code safely
   */
  private async executeCustomToolCode(code: string, input: any): Promise<any> {
    try {
      // Create a function from the code
      // TODO: In production, use a proper sandboxing solution
      const func = new Function("input", `return (async () => { ${code} })()`);
      const result = await func(input);
      return result;
    } catch (error) {
      console.error("Custom tool execution error:", error);
      return {
        success: false,
        error: `Tool execution failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      };
    }
  }

  /**
   * Get tools for a specific agent
   */
  async getToolsForAgent(
    agentConfig: AgentConfig,
    allSubagents: AgentConfig[],
    customTools: CustomTool[],
    apiKey: string
  ): Promise<Record<string, any>> {
    const tools: Record<string, any> = {};

    // Add selected built-in tools
    for (const toolId of agentConfig.selected_tools) {
      const builtinTool = this.builtinTools.get(toolId);
      if (builtinTool) {
        tools[toolId] = builtinTool;
      }

      // Check if it's a custom tool
      const customTool = customTools.find((t) => t.id === toolId);
      if (customTool) {
        // Register if not already registered
        if (!this.customTools.has(customTool.name)) {
          this.registerCustomTool(customTool);
        }
        const tool = this.customTools.get(customTool.name);
        if (tool) {
          tools[customTool.name] = tool;
        }
      }
    }

    // Add subagent tools (only for orchestrator)
    if (agentConfig.type === "orchestrator") {
      const subagentTools = await generateSubagentTools(
        agentConfig.project_id,
        allSubagents,
        apiKey,
        (toolIds: string[]) => this.getToolsByIds(toolIds)
      );

      Object.assign(tools, subagentTools);
    }

    return tools;
  }

  /**
   * Get tools by their IDs
   */
  private getToolsByIds(toolIds: string[]): Record<string, any> {
    const tools: Record<string, any> = {};

    for (const toolId of toolIds) {
      const builtinTool = this.builtinTools.get(toolId);
      if (builtinTool) {
        tools[toolId] = builtinTool;
      }

      const customTool = this.customTools.get(toolId);
      if (customTool) {
        tools[toolId] = customTool;
      }
    }

    return tools;
  }

  /**
   * Load all custom tools for a project
   */
  loadCustomTools(customTools: CustomTool[]) {
    for (const customTool of customTools) {
      this.registerCustomTool(customTool);
    }
  }

  /**
   * Get all registered tool names
   */
  getAllToolNames(): string[] {
    return [
      ...Array.from(this.builtinTools.keys()),
      ...Array.from(this.customTools.keys()),
    ];
  }
}
