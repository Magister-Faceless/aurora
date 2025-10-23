import { openai } from "@ai-sdk/openai";
import { streamText, tool } from "ai";
import { z } from "zod";

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    model: openai("gpt-4o"),
    messages,
    system: `You are Aurora, an intelligent AI project management assistant.
You help users manage their projects by:
- Creating and editing files
- Organizing project structure
- Providing coding assistance
- Managing tasks and plans
- Answering questions about the project

You have access to tools to interact with the project files and structure.
Be helpful, concise, and proactive in suggesting improvements.`,
    tools: {
      // File Management Tools
      read_file: tool({
        description: "Read the contents of a file in the project",
        parameters: z.object({
          file_id: z.string().describe("The ID of the file to read"),
        }),
        execute: async ({ file_id }) => {
          // TODO: Implement file reading from database
          return {
            success: false,
            message: "File reading not yet implemented",
          };
        },
      }),

      write_file: tool({
        description: "Write or update the contents of a file",
        parameters: z.object({
          file_id: z.string().describe("The ID of the file to write"),
          content: z.string().describe("The new content for the file"),
        }),
        execute: async ({ file_id, content }) => {
          // TODO: Implement file writing to database
          return {
            success: false,
            message: "File writing not yet implemented",
          };
        },
      }),

      create_file: tool({
        description: "Create a new file in the project",
        parameters: z.object({
          name: z.string().describe("The name of the file including extension"),
          content: z.string().describe("The initial content of the file"),
          path: z.string().describe("The path where the file should be created"),
        }),
        execute: async ({ name, content, path }) => {
          // TODO: Implement file creation
          return {
            success: false,
            message: "File creation not yet implemented",
          };
        },
      }),

      list_files: tool({
        description: "List all files and folders in the project",
        parameters: z.object({
          project_id: z.string().describe("The ID of the project"),
        }),
        execute: async ({ project_id }) => {
          // TODO: Implement file listing
          return {
            success: false,
            message: "File listing not yet implemented",
          };
        },
      }),

      // Context Management Tools
      write_context_note: tool({
        description: "Save important information to working memory for later reference",
        parameters: z.object({
          title: z.string().describe("A descriptive title for the note"),
          content: z.string().describe("The content to remember"),
          tags: z.array(z.string()).optional().describe("Optional tags for categorization"),
        }),
        execute: async ({ title, content, tags }) => {
          // TODO: Implement context note saving
          return {
            success: false,
            message: "Context notes not yet implemented",
          };
        },
      }),

      read_context_notes: tool({
        description: "Read saved context notes",
        parameters: z.object({
          query: z.string().optional().describe("Optional search query to filter notes"),
        }),
        execute: async ({ query }) => {
          // TODO: Implement context note reading
          return {
            success: false,
            message: "Context notes not yet implemented",
          };
        },
      }),
    },
    maxSteps: 10, // Allow multi-step tool execution
  });

  return result.toDataStreamResponse();
}
