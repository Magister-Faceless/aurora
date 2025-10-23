import { z } from "zod";

// ============================================
// PROJECT SCHEMAS
// ============================================

export const ProjectSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Project name is required"),
  root_path: z.string(), // Path to actual project files on disk
  description: z.string().optional(),
  created_at: z.string().or(z.date()),
  updated_at: z.string().or(z.date()),
  settings: z
    .object({
      // Model Configuration
      model_provider: z.string().default("openai"),
      model: z.string().default("gpt-4o"),
      temperature: z.number().min(0).max(2).default(0.7),
      max_tokens: z.number().optional(),
      system_prompt: z.string().optional(),
      
      // API Keys - User-provided through Settings UI
      api_keys: z
        .object({
          openai: z.string().optional(),
          anthropic: z.string().optional(),
          perplexity: z.string().optional(),
          openrouter: z.string().optional(),
        })
        .optional(),
    })
    .optional(),
});

export type Project = z.infer<typeof ProjectSchema>;

// ============================================
// FILE & FOLDER SCHEMAS
// ============================================

export const FileTypeEnum = z.enum([
  "text",
  "markdown",
  "javascript",
  "typescript",
  "python",
  "html",
  "css",
  "json",
  "yaml",
  "xml",
  "other",
]);

export type FileType = z.infer<typeof FileTypeEnum>;

export const FileSchema = z.object({
  id: z.string(),
  project_id: z.string(),
  name: z.string().min(1, "File name is required"),
  type: FileTypeEnum,
  content: z.string(),
  path: z.string(),
  parent_folder_id: z.string().nullable(),
  size: z.number(),
  created_at: z.string().or(z.date()),
  updated_at: z.string().or(z.date()),
});

export type File = z.infer<typeof FileSchema>;

export const FolderSchema = z.object({
  id: z.string(),
  project_id: z.string(),
  name: z.string().min(1, "Folder name is required"),
  path: z.string(),
  parent_id: z.string().nullable(),
  created_at: z.string().or(z.date()),
  updated_at: z.string().or(z.date()),
});

export type Folder = z.infer<typeof FolderSchema>;

// ============================================
// AGENT CONFIGURATION SCHEMAS
// ============================================

export const AgentTypeEnum = z.enum(["orchestrator", "subagent"]);
export type AgentType = z.infer<typeof AgentTypeEnum>;

export const AgentConfigSchema = z.object({
  id: z.string(),
  project_id: z.string(),
  name: z.string().min(1, "Agent name is required"),
  type: AgentTypeEnum,
  provider: z.string().default("openrouter"),
  model: z.string(),
  settings: z.object({
    temperature: z.number().min(0).max(2).default(0.7),
    max_tokens: z.number().optional(),
    top_p: z.number().min(0).max(1).optional(),
    system_prompt: z.string().optional(),
  }),
  selected_tools: z.array(z.string()).default([]),
  created_at: z.string().or(z.date()),
  updated_at: z.string().or(z.date()),
});

export type AgentConfig = z.infer<typeof AgentConfigSchema>;

// ============================================
// CUSTOM TOOL SCHEMAS
// ============================================

export const CustomToolSchema = z.object({
  id: z.string(),
  project_id: z.string(),
  name: z.string().min(1, "Tool name is required"),
  description: z.string(),
  input_schema: z.record(z.any()), // JSON representation of Zod schema
  execution_code: z.string(),
  created_at: z.string().or(z.date()),
  updated_at: z.string().or(z.date()),
});

export type CustomTool = z.infer<typeof CustomToolSchema>;

// ============================================
// TOOL REGISTRY SCHEMAS
// ============================================

export const ToolCategoryEnum = z.enum([
  "file_management",
  "context",
  "search",
  "external",
  "custom",
]);

export type ToolCategory = z.infer<typeof ToolCategoryEnum>;

export const ToolRegistrySchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  category: ToolCategoryEnum,
  input_schema: z.record(z.any()),
  is_builtin: z.boolean().default(true),
});

export type ToolRegistry = z.infer<typeof ToolRegistrySchema>;

// ============================================
// API KEYS SCHEMAS
// ============================================

export const APIKeySchema = z.object({
  id: z.string(),
  project_id: z.string(),
  provider: z.string(), // "openrouter", "openai", "anthropic", etc.
  key_name: z.string(), // User-friendly name
  encrypted_key: z.string(), // Encrypted API key
  is_active: z.boolean().default(true),
  last_validated: z.string().or(z.date()).nullable(),
  created_at: z.string().or(z.date()),
  updated_at: z.string().or(z.date()),
});

export type APIKey = z.infer<typeof APIKeySchema>;

// ============================================
// CHAT MESSAGE SCHEMAS
// ============================================

export const MessageRoleEnum = z.enum(["user", "assistant", "system", "tool"]);

export type MessageRole = z.infer<typeof MessageRoleEnum>;

export const ChatMessageSchema = z.object({
  id: z.string(),
  project_id: z.string(),
  role: MessageRoleEnum,
  content: z.string(),
  timestamp: z.string().or(z.date()),
  created_at: z.string().or(z.date()).optional(),
  metadata: z.record(z.any()).optional(), // For tool calls, timestamps, etc.
  parts: z.array(z.any()).optional(),
  tool_calls: z.array(z.any()).optional(),
});

export type ChatMessage = z.infer<typeof ChatMessageSchema>;

// ============================================
// AI CONTEXT SCHEMAS
// ============================================

export const ContextTypeEnum = z.enum([
  "note",
  "summary",
  "plan",
  "memory",
  "other",
]);

export type ContextType = z.infer<typeof ContextTypeEnum>;

export const AIContextSchema = z.object({
  id: z.string(),
  project_id: z.string(),
  context_type: ContextTypeEnum,
  title: z.string(),
  content: z.string(),
  metadata: z.record(z.any()).optional(),
  created_at: z.string().or(z.date()),
  updated_at: z.string().or(z.date()),
});

export type AIContext = z.infer<typeof AIContextSchema>;

// ============================================
// TOOL CALL SCHEMAS
// ============================================

export const ToolCallStatusEnum = z.enum([
  "pending",
  "executing",
  "success",
  "error",
]);

export type ToolCallStatus = z.infer<typeof ToolCallStatusEnum>;

export const ToolCallSchema = z.object({
  id: z.string(),
  project_id: z.string(),
  tool_name: z.string(),
  tool_call_id: z.string(),
  inputs: z.record(z.any()),
  outputs: z.any().optional(),
  status: ToolCallStatusEnum,
  error: z.string().optional(),
  duration_ms: z.number().optional(),
  timestamp: z.string().or(z.date()),
});

export type ToolCall = z.infer<typeof ToolCallSchema>;

// ============================================
// TASK PLAN SCHEMAS
// ============================================

export const TaskStatusEnum = z.enum([
  "pending",
  "in_progress",
  "completed",
  "failed",
  "cancelled",
]);

export type TaskStatus = z.infer<typeof TaskStatusEnum>;

export const TaskStepSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  status: TaskStatusEnum,
  order: z.number(),
  parent_id: z.string().nullable(),
  created_at: z.string().or(z.date()),
  completed_at: z.string().or(z.date()).nullable().optional(),
});

export type TaskStep = z.infer<typeof TaskStepSchema>;

export const TaskPlanSchema = z.object({
  id: z.string(),
  project_id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  steps: z.array(TaskStepSchema),
  status: TaskStatusEnum,
  created_at: z.string().or(z.date()),
  updated_at: z.string().or(z.date()),
  completed_at: z.string().or(z.date()).nullable().optional(),
});

export type TaskPlan = z.infer<typeof TaskPlanSchema>;

// ============================================
// SUBAGENT CONFIGURATION SCHEMAS
// ============================================

export const SubagentTypeEnum = z.enum([
  "research",
  "code",
  "documentation",
  "planning",
  "analysis",
]);

export type SubagentType = z.infer<typeof SubagentTypeEnum>;

export const SubagentConfigSchema = z.object({
  id: z.string(),
  project_id: z.string(),
  type: SubagentTypeEnum,
  name: z.string(),
  enabled: z.boolean().default(true),
  model_provider: z.string().optional(),
  model: z.string().optional(),
  system_prompt: z.string().optional(),
  temperature: z.number().min(0).max(2).optional(),
  max_tokens: z.number().optional(),
  available_tools: z.array(z.string()).optional(),
  created_at: z.string().or(z.date()),
  updated_at: z.string().or(z.date()),
});

export type SubagentConfig = z.infer<typeof SubagentConfigSchema>;

// ============================================
// TOOL CONFIGURATION SCHEMAS
// ============================================

export const ToolConfigSchema = z.object({
  id: z.string(),
  project_id: z.string(),
  tool_name: z.string(),
  enabled: z.boolean().default(true),
  requires_confirmation: z.boolean().default(false),
  settings: z.record(z.any()).optional(),
  created_at: z.string().or(z.date()),
  updated_at: z.string().or(z.date()),
});

export type ToolConfig = z.infer<typeof ToolConfigSchema>;
