import Database from "better-sqlite3";
import path from "path";
import os from "os";
import fs from "fs";

let db: Database.Database | null = null;

/**
 * Get or create database instance
 */
export async function getDatabase(): Promise<Database.Database> {
  if (db) return db;

  // Get app data directory - use Node.js for server-side compatibility
  const homeDir = os.homedir();
  const appDir = path.join(homeDir, ".aurora");
  
  // Ensure directory exists
  if (!fs.existsSync(appDir)) {
    fs.mkdirSync(appDir, { recursive: true });
  }
  
  const dbPath = path.join(appDir, "aurora.db");

  console.log(`Initializing database at: ${dbPath}`);

  // Create database
  db = new Database(dbPath);
  
  // Enable WAL mode for better performance
  db.pragma("journal_mode = WAL");
  
  // Initialize schema
  initializeSchema(db);
  
  return db;
}

/**
 * Initialize database schema
 */
function initializeSchema(database: Database.Database) {
  database.exec(`
    -- Projects table
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      root_path TEXT NOT NULL,
      description TEXT,
      settings TEXT, -- JSON
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- Chat messages table
    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      role TEXT NOT NULL, -- 'user', 'assistant', 'system', 'tool'
      content TEXT NOT NULL,
      metadata TEXT, -- JSON for tool calls, timestamps, etc.
      created_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    -- Context notes table (working memory)
    CREATE TABLE IF NOT EXISTS context_notes (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      tags TEXT, -- JSON array
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    -- Agent configurations table
    CREATE TABLE IF NOT EXISTS agent_configs (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL, -- 'orchestrator', 'subagent'
      provider TEXT NOT NULL,
      model TEXT NOT NULL,
      settings TEXT NOT NULL, -- JSON
      selected_tools TEXT NOT NULL, -- JSON array
      enabled INTEGER DEFAULT 1, -- Boolean (0 or 1)
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    -- Custom tools table
    CREATE TABLE IF NOT EXISTS custom_tools (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      input_schema TEXT NOT NULL, -- JSON
      execution_code TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    -- API keys table
    CREATE TABLE IF NOT EXISTS api_keys (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      provider TEXT NOT NULL,
      key_name TEXT NOT NULL,
      encrypted_key TEXT NOT NULL,
      is_active INTEGER DEFAULT 1, -- Boolean
      last_validated TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    -- Tool execution logs table
    CREATE TABLE IF NOT EXISTS tool_logs (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      tool_name TEXT NOT NULL,
      inputs TEXT, -- JSON
      outputs TEXT, -- JSON
      duration_ms INTEGER,
      status TEXT, -- 'success', 'error'
      error_message TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    -- File cache table (optional, for indexing and search)
    CREATE TABLE IF NOT EXISTS file_cache (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      file_path TEXT NOT NULL, -- Relative path
      content_hash TEXT,
      file_size INTEGER,
      last_indexed TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
      UNIQUE(project_id, file_path)
    );

    -- Create indexes for better query performance
    CREATE INDEX IF NOT EXISTS idx_chat_messages_project ON chat_messages(project_id);
    CREATE INDEX IF NOT EXISTS idx_chat_messages_created ON chat_messages(created_at);
    CREATE INDEX IF NOT EXISTS idx_context_notes_project ON context_notes(project_id);
    CREATE INDEX IF NOT EXISTS idx_agent_configs_project ON agent_configs(project_id);
    CREATE INDEX IF NOT EXISTS idx_custom_tools_project ON custom_tools(project_id);
    CREATE INDEX IF NOT EXISTS idx_api_keys_project ON api_keys(project_id);
    CREATE INDEX IF NOT EXISTS idx_tool_logs_project ON tool_logs(project_id);
    CREATE INDEX IF NOT EXISTS idx_tool_logs_created ON tool_logs(created_at);
    CREATE INDEX IF NOT EXISTS idx_file_cache_project ON file_cache(project_id);
  `);

  console.log("Database schema initialized");
}

/**
 * Close database connection
 */
export function closeDatabase() {
  if (db) {
    db.close();
    db = null;
    console.log("Database connection closed");
  }
}

/**
 * Execute a raw query (for advanced use cases)
 */
export function executeQuery(query: string, params?: any[]) {
  if (!db) throw new Error("Database not initialized");
  return db.prepare(query).all(params);
}
