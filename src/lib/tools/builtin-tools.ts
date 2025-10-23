import { tool } from "ai";
import { z } from "zod";
import type { ToolRegistry } from "../db/schemas";
import { dbService } from "../db/db-service";
import {
  readProjectFile,
  writeProjectFile,
  createProjectFile,
  createProjectDirectory,
  deleteProjectFile,
  deleteProjectDirectory,
  listProjectFiles,
  renameProjectItem,
  getFileInfo,
} from "../tauri/file-commands";

/**
 * Built-in tools registry
 * These are the core tools available to all agents
 */
export const BUILTIN_TOOLS: ToolRegistry[] = [
  // ============================================
  // FILE MANAGEMENT TOOLS
  // ============================================
  {
    id: "read_file",
    name: "read_file",
    description: "Read the contents of a file in the project",
    category: "file_management",
    input_schema: {
      file_id: {
        type: "string",
        description: "The ID of the file to read",
      },
    },
    is_builtin: true,
  },
  {
    id: "write_file",
    name: "write_file",
    description: "Write or update the contents of a file",
    category: "file_management",
    input_schema: {
      file_id: {
        type: "string",
        description: "The ID of the file to write",
      },
      content: {
        type: "string",
        description: "The new content for the file",
      },
    },
    is_builtin: true,
  },
  {
    id: "create_file",
    name: "create_file",
    description: "Create a new file in the project",
    category: "file_management",
    input_schema: {
      name: {
        type: "string",
        description: "The name of the file including extension",
      },
      content: {
        type: "string",
        description: "The initial content of the file",
      },
      path: {
        type: "string",
        description: "The path where the file should be created",
      },
    },
    is_builtin: true,
  },
  {
    id: "create_folder",
    name: "create_folder",
    description: "Create a new folder/directory in the project",
    category: "file_management",
    input_schema: {
      name: {
        type: "string",
        description: "The name of the folder",
      },
      path: {
        type: "string",
        description: "The path where the folder should be created",
      },
    },
    is_builtin: true,
  },
  {
    id: "list_files",
    name: "list_files",
    description: "List all files and folders in the project or a specific directory",
    category: "file_management",
    input_schema: {
      path: {
        type: "string",
        description: "The path to list files from (optional, defaults to root)",
        optional: true,
      },
    },
    is_builtin: true,
  },
  {
    id: "delete_file",
    name: "delete_file",
    description: "Delete a file from the project",
    category: "file_management",
    input_schema: {
      file_id: {
        type: "string",
        description: "The ID of the file to delete",
      },
    },
    is_builtin: true,
  },
  {
    id: "rename_file",
    name: "rename_file",
    description: "Rename a file or folder",
    category: "file_management",
    input_schema: {
      item_id: {
        type: "string",
        description: "The ID of the file or folder to rename",
      },
      new_name: {
        type: "string",
        description: "The new name",
      },
    },
    is_builtin: true,
  },
  {
    id: "search_files",
    name: "search_files",
    description: "Search for files by name or content",
    category: "file_management",
    input_schema: {
      query: {
        type: "string",
        description: "The search query",
      },
      search_content: {
        type: "boolean",
        description: "Whether to search file contents (default: false)",
        optional: true,
      },
    },
    is_builtin: true,
  },

  // ============================================
  // CONTEXT MANAGEMENT TOOLS
  // ============================================
  {
    id: "write_context_note",
    name: "write_context_note",
    description: "Save important information to working memory for later reference",
    category: "context",
    input_schema: {
      title: {
        type: "string",
        description: "A descriptive title for the note",
      },
      content: {
        type: "string",
        description: "The content to remember",
      },
      tags: {
        type: "array",
        description: "Optional tags for categorization",
        optional: true,
      },
    },
    is_builtin: true,
  },
  {
    id: "read_context_notes",
    name: "read_context_notes",
    description: "Read saved context notes",
    category: "context",
    input_schema: {
      query: {
        type: "string",
        description: "Optional search query to filter notes",
        optional: true,
      },
    },
    is_builtin: true,
  },
  {
    id: "delete_context_note",
    name: "delete_context_note",
    description: "Delete a context note",
    category: "context",
    input_schema: {
      note_id: {
        type: "string",
        description: "The ID of the note to delete",
      },
    },
    is_builtin: true,
  },

  // ============================================
  // CODE ANALYSIS TOOLS (Delegate to subagent)
  // ============================================
  {
    id: "analyze_code",
    name: "analyze_code",
    description: "Analyze code quality, security, and performance (uses Code Analysis subagent)",
    category: "external",
    input_schema: {
      file_id: {
        type: "string",
        description: "The ID of the file to analyze",
      },
      analysis_type: {
        type: "string",
        description: "Type of analysis: quality, security, performance, or all",
      },
    },
    is_builtin: true,
  },

  // ============================================
  // PLANNING TOOLS (Delegate to subagent)
  // ============================================
  {
    id: "create_plan",
    name: "create_plan",
    description: "Create a project plan or task breakdown (uses Planning subagent)",
    category: "external",
    input_schema: {
      goal: {
        type: "string",
        description: "The goal or objective to plan for",
      },
      context: {
        type: "string",
        description: "Additional context about the project",
        optional: true,
      },
    },
    is_builtin: true,
  },

  // ============================================
  // SEARCH TOOLS (Future)
  // ============================================
  {
    id: "search_web",
    name: "search_web",
    description: "Search the web for information (requires external API)",
    category: "search",
    input_schema: {
      query: {
        type: "string",
        description: "The search query",
      },
    },
    is_builtin: true,
  },
];

/**
 * Get tools by category
 */
export function getToolsByCategory(category: string): ToolRegistry[] {
  return BUILTIN_TOOLS.filter((tool) => tool.category === category);
}

/**
 * Get tool by ID
 */
export function getToolById(id: string): ToolRegistry | undefined {
  return BUILTIN_TOOLS.find((tool) => tool.id === id);
}

/**
 * Get all tool categories
 */
export function getToolCategories(): string[] {
  return Array.from(new Set(BUILTIN_TOOLS.map((tool) => tool.category)));
}

/**
 * Get category display name
 */
export function getCategoryDisplayName(category: string): string {
  const names: Record<string, string> = {
    file_management: "File Management",
    context: "Context Management",
    search: "Search & Research",
    external: "External Services",
    custom: "Custom Tools",
  };
  return names[category] || category;
}

/**
 * Get category description
 */
export function getCategoryDescription(category: string): string {
  const descriptions: Record<string, string> = {
    file_management: "Create, read, update, and delete files and folders",
    context: "Save and retrieve important information during conversations",
    search: "Search the web and external knowledge bases",
    external: "Integrate with external services and APIs",
    custom: "User-defined tools created in the UI",
  };
  return descriptions[category] || "";
}

/**
 * Get category icon
 */
export function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    file_management: "📁",
    context: "🧠",
    search: "🔍",
    external: "🔌",
    custom: "✨",
  };
  return icons[category] || "🔧";
}
