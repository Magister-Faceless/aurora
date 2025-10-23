import { getDatabase } from "./database";
import type {
  Project,
  File as FileType,
  Folder,
  ChatMessage,
  AgentConfig,
  CustomTool,
  APIKey,
} from "./schemas";

/**
 * Database service providing CRUD operations for all entities
 */
export class DatabaseService {
  // ============================================
  // PROJECTS
  // ============================================

  async createProject(project: Omit<Project, "created_at" | "updated_at">) {
    const db = await getDatabase();
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO projects (id, name, root_path, description, settings, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      project.id,
      project.name,
      project.root_path,
      project.description || null,
      JSON.stringify(project.settings || {}),
      now,
      now
    );

    return { ...project, created_at: now, updated_at: now };
  }

  async getProject(id: string): Promise<Project | null> {
    const db = await getDatabase();
    const stmt = db.prepare("SELECT * FROM projects WHERE id = ?");
    const row = stmt.get(id) as any;

    if (!row) return null;

    return {
      ...row,
      settings: JSON.parse(row.settings || "{}"),
    };
  }

  async getAllProjects(): Promise<Project[]> {
    const db = await getDatabase();
    const stmt = db.prepare("SELECT * FROM projects ORDER BY updated_at DESC");
    const rows = stmt.all() as any[];

    return rows.map((row) => ({
      ...row,
      settings: JSON.parse(row.settings || "{}"),
    }));
  }

  async updateProject(id: string, updates: Partial<Project>) {
    const db = await getDatabase();
    const now = new Date().toISOString();

    const fields = [];
    const values = [];

    if (updates.name !== undefined) {
      fields.push("name = ?");
      values.push(updates.name);
    }
    if (updates.root_path !== undefined) {
      fields.push("root_path = ?");
      values.push(updates.root_path);
    }
    if (updates.description !== undefined) {
      fields.push("description = ?");
      values.push(updates.description);
    }
    if (updates.settings !== undefined) {
      fields.push("settings = ?");
      values.push(JSON.stringify(updates.settings));
    }

    fields.push("updated_at = ?");
    values.push(now);
    values.push(id);

    const stmt = db.prepare(`
      UPDATE projects SET ${fields.join(", ")} WHERE id = ?
    `);

    stmt.run(...values);
  }

  async deleteProject(id: string) {
    const db = await getDatabase();
    const stmt = db.prepare("DELETE FROM projects WHERE id = ?");
    stmt.run(id);
  }

  // ============================================
  // CHAT MESSAGES
  // ============================================

  async createChatMessage(
    message: Omit<ChatMessage, "created_at">
  ): Promise<ChatMessage> {
    const db = await getDatabase();
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO chat_messages (id, project_id, role, content, metadata, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      message.id,
      message.project_id,
      message.role,
      message.content,
      JSON.stringify(message.metadata || {}),
      now
    );

    return { ...message, created_at: now };
  }

  async getChatMessages(projectId: string): Promise<ChatMessage[]> {
    const db = await getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM chat_messages 
      WHERE project_id = ? 
      ORDER BY created_at ASC
    `);
    const rows = stmt.all(projectId) as any[];

    return rows.map((row) => ({
      ...row,
      metadata: JSON.parse(row.metadata || "{}"),
    }));
  }

  async deleteChatMessage(id: string) {
    const db = await getDatabase();
    const stmt = db.prepare("DELETE FROM chat_messages WHERE id = ?");
    stmt.run(id);
  }

  async clearChatHistory(projectId: string) {
    const db = await getDatabase();
    const stmt = db.prepare("DELETE FROM chat_messages WHERE project_id = ?");
    stmt.run(projectId);
  }

  // ============================================
  // CONTEXT NOTES
  // ============================================

  async createContextNote(
    note: Omit<ChatMessage, "created_at" | "updated_at">
  ) {
    const db = await getDatabase();
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO context_notes (id, project_id, title, content, tags, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      note.id,
      note.project_id,
      (note as any).title,
      note.content,
      JSON.stringify((note as any).tags || []),
      now,
      now
    );

    return { ...note, created_at: now, updated_at: now };
  }

  async getContextNotes(projectId: string) {
    const db = await getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM context_notes 
      WHERE project_id = ? 
      ORDER BY updated_at DESC
    `);
    const rows = stmt.all(projectId) as any[];

    return rows.map((row) => ({
      ...row,
      tags: JSON.parse(row.tags || "[]"),
    }));
  }

  async updateContextNote(id: string, updates: any) {
    const db = await getDatabase();
    const now = new Date().toISOString();

    const fields = [];
    const values = [];

    if (updates.title !== undefined) {
      fields.push("title = ?");
      values.push(updates.title);
    }
    if (updates.content !== undefined) {
      fields.push("content = ?");
      values.push(updates.content);
    }
    if (updates.tags !== undefined) {
      fields.push("tags = ?");
      values.push(JSON.stringify(updates.tags));
    }

    fields.push("updated_at = ?");
    values.push(now);
    values.push(id);

    const stmt = db.prepare(`
      UPDATE context_notes SET ${fields.join(", ")} WHERE id = ?
    `);

    stmt.run(...values);
  }

  async deleteContextNote(id: string) {
    const db = await getDatabase();
    const stmt = db.prepare("DELETE FROM context_notes WHERE id = ?");
    stmt.run(id);
  }

  // ============================================
  // AGENT CONFIGS
  // ============================================

  async createAgentConfig(
    config: Omit<AgentConfig, "created_at" | "updated_at">
  ) {
    const db = await getDatabase();
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO agent_configs (
        id, project_id, name, type, provider, model, 
        settings, selected_tools, enabled, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      config.id,
      config.project_id,
      config.name,
      config.type,
      config.provider,
      config.model,
      JSON.stringify(config.settings),
      JSON.stringify(config.selected_tools),
      (config as any).enabled !== false ? 1 : 0,
      now,
      now
    );

    return { ...config, created_at: now, updated_at: now };
  }

  async getAgentConfigs(projectId: string): Promise<AgentConfig[]> {
    const db = await getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM agent_configs 
      WHERE project_id = ? 
      ORDER BY created_at ASC
    `);
    const rows = stmt.all(projectId) as any[];

    return rows.map((row) => ({
      ...row,
      settings: JSON.parse(row.settings),
      selected_tools: JSON.parse(row.selected_tools),
      enabled: row.enabled === 1,
    }));
  }

  async updateAgentConfig(id: string, updates: Partial<AgentConfig>) {
    const db = await getDatabase();
    const now = new Date().toISOString();

    const fields = [];
    const values = [];

    if (updates.name !== undefined) {
      fields.push("name = ?");
      values.push(updates.name);
    }
    if (updates.provider !== undefined) {
      fields.push("provider = ?");
      values.push(updates.provider);
    }
    if (updates.model !== undefined) {
      fields.push("model = ?");
      values.push(updates.model);
    }
    if (updates.settings !== undefined) {
      fields.push("settings = ?");
      values.push(JSON.stringify(updates.settings));
    }
    if (updates.selected_tools !== undefined) {
      fields.push("selected_tools = ?");
      values.push(JSON.stringify(updates.selected_tools));
    }
    if ((updates as any).enabled !== undefined) {
      fields.push("enabled = ?");
      values.push((updates as any).enabled ? 1 : 0);
    }

    fields.push("updated_at = ?");
    values.push(now);
    values.push(id);

    const stmt = db.prepare(`
      UPDATE agent_configs SET ${fields.join(", ")} WHERE id = ?
    `);

    stmt.run(...values);
  }

  async deleteAgentConfig(id: string) {
    const db = await getDatabase();
    const stmt = db.prepare("DELETE FROM agent_configs WHERE id = ?");
    stmt.run(id);
  }

  // ============================================
  // CUSTOM TOOLS
  // ============================================

  async createCustomTool(tool: Omit<CustomTool, "created_at" | "updated_at">) {
    const db = await getDatabase();
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO custom_tools (
        id, project_id, name, description, input_schema, 
        execution_code, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      tool.id,
      tool.project_id,
      tool.name,
      tool.description,
      JSON.stringify(tool.input_schema),
      tool.execution_code,
      now,
      now
    );

    return { ...tool, created_at: now, updated_at: now };
  }

  async getCustomTools(projectId: string): Promise<CustomTool[]> {
    const db = await getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM custom_tools 
      WHERE project_id = ? 
      ORDER BY created_at ASC
    `);
    const rows = stmt.all(projectId) as any[];

    return rows.map((row) => ({
      ...row,
      input_schema: JSON.parse(row.input_schema),
    }));
  }

  async updateCustomTool(id: string, updates: Partial<CustomTool>) {
    const db = await getDatabase();
    const now = new Date().toISOString();

    const fields = [];
    const values = [];

    if (updates.name !== undefined) {
      fields.push("name = ?");
      values.push(updates.name);
    }
    if (updates.description !== undefined) {
      fields.push("description = ?");
      values.push(updates.description);
    }
    if (updates.input_schema !== undefined) {
      fields.push("input_schema = ?");
      values.push(JSON.stringify(updates.input_schema));
    }
    if (updates.execution_code !== undefined) {
      fields.push("execution_code = ?");
      values.push(updates.execution_code);
    }

    fields.push("updated_at = ?");
    values.push(now);
    values.push(id);

    const stmt = db.prepare(`
      UPDATE custom_tools SET ${fields.join(", ")} WHERE id = ?
    `);

    stmt.run(...values);
  }

  async deleteCustomTool(id: string) {
    const db = await getDatabase();
    const stmt = db.prepare("DELETE FROM custom_tools WHERE id = ?");
    stmt.run(id);
  }

  // ============================================
  // API KEYS
  // ============================================

  async createAPIKey(key: Omit<APIKey, "created_at" | "updated_at">) {
    const db = await getDatabase();
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO api_keys (
        id, project_id, provider, key_name, encrypted_key, 
        is_active, last_validated, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      key.id,
      key.project_id,
      key.provider,
      key.key_name,
      key.encrypted_key,
      key.is_active !== false ? 1 : 0,
      key.last_validated || null,
      now,
      now
    );

    return { ...key, created_at: now, updated_at: now };
  }

  async getAPIKeys(projectId: string): Promise<APIKey[]> {
    const db = await getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM api_keys 
      WHERE project_id = ? 
      ORDER BY created_at DESC
    `);
    const rows = stmt.all(projectId) as any[];

    return rows.map((row) => ({
      ...row,
      is_active: row.is_active === 1,
    }));
  }

  async updateAPIKey(id: string, updates: Partial<APIKey>) {
    const db = await getDatabase();
    const now = new Date().toISOString();

    const fields = [];
    const values = [];

    if (updates.key_name !== undefined) {
      fields.push("key_name = ?");
      values.push(updates.key_name);
    }
    if (updates.encrypted_key !== undefined) {
      fields.push("encrypted_key = ?");
      values.push(updates.encrypted_key);
    }
    if (updates.is_active !== undefined) {
      fields.push("is_active = ?");
      values.push(updates.is_active ? 1 : 0);
    }
    if (updates.last_validated !== undefined) {
      fields.push("last_validated = ?");
      values.push(updates.last_validated);
    }

    fields.push("updated_at = ?");
    values.push(now);
    values.push(id);

    const stmt = db.prepare(`
      UPDATE api_keys SET ${fields.join(", ")} WHERE id = ?
    `);

    stmt.run(...values);
  }

  async deleteAPIKey(id: string) {
    const db = await getDatabase();
    const stmt = db.prepare("DELETE FROM api_keys WHERE id = ?");
    stmt.run(id);
  }

  // ============================================
  // TOOL LOGS
  // ============================================

  async logToolExecution(log: {
    id: string;
    project_id: string;
    tool_name: string;
    inputs: any;
    outputs: any;
    duration_ms: number;
    status: "success" | "error";
    error_message?: string;
  }) {
    const db = await getDatabase();
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO tool_logs (
        id, project_id, tool_name, inputs, outputs, 
        duration_ms, status, error_message, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      log.id,
      log.project_id,
      log.tool_name,
      JSON.stringify(log.inputs),
      JSON.stringify(log.outputs),
      log.duration_ms,
      log.status,
      log.error_message || null,
      now
    );
  }

  async getToolLogs(projectId: string, limit = 100) {
    const db = await getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM tool_logs 
      WHERE project_id = ? 
      ORDER BY created_at DESC 
      LIMIT ?
    `);
    const rows = stmt.all(projectId, limit) as any[];

    return rows.map((row) => ({
      ...row,
      inputs: JSON.parse(row.inputs || "{}"),
      outputs: JSON.parse(row.outputs || "{}"),
    }));
  }
}

// Export singleton instance
export const dbService = new DatabaseService();
