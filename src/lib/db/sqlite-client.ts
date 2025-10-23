import type Database from "better-sqlite3";

let db: Database.Database | null = null;

export async function getDatabase(): Promise<Database.Database> {
  if (db) {
    return db;
  }

  try {
    // Dynamically import better-sqlite3 and path (only works in Node.js/Tauri)
    const Database = (await import('better-sqlite3')).default;
    const path = await import('path');
    
    // Get the database path
    let dbPath: string;
    
    if (typeof window !== 'undefined' && '__TAURI__' in window) {
      // Tauri desktop app - use app data directory
      const { appDataDir } = await import('@tauri-apps/api/path');
      const appData = await appDataDir();
      dbPath = path.join(appData, 'aurora', 'aurora.db');
    } else {
      // Web mode - use local file in project directory
      dbPath = path.join(process.cwd(), 'aurora.db');
    }

    console.log('📁 Database path:', dbPath);

    // Create database connection
    db = new Database(dbPath);
    
    // Enable foreign keys
    db.pragma('foreign_keys = ON');
    
    // Initialize schema
    initializeSchema(db);
    
    console.log('✅ SQLite database connected');
    return db;
  } catch (error) {
    console.error('❌ Failed to connect to SQLite:', error);
    throw error;
  }
}

function initializeSchema(db: Database.Database) {
  // Create tables
  db.exec(`
    -- Projects table
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      settings TEXT -- JSON string
    );

    -- Files table
    CREATE TABLE IF NOT EXISTS files (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      content TEXT,
      path TEXT NOT NULL,
      size INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    -- Folders table
    CREATE TABLE IF NOT EXISTS folders (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      name TEXT NOT NULL,
      path TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    -- Chat messages table
    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      metadata TEXT, -- JSON string
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    -- AI context table
    CREATE TABLE IF NOT EXISTS ai_context (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      type TEXT NOT NULL,
      content TEXT NOT NULL,
      source TEXT,
      created_at TEXT NOT NULL,
      metadata TEXT, -- JSON string
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    -- Tool calls table
    CREATE TABLE IF NOT EXISTS tool_calls (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      message_id TEXT,
      tool_name TEXT NOT NULL,
      arguments TEXT NOT NULL, -- JSON string
      result TEXT,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      completed_at TEXT,
      error TEXT,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    -- Task plans table
    CREATE TABLE IF NOT EXISTS task_plans (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      steps TEXT NOT NULL, -- JSON array
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    -- Subagent configs table
    CREATE TABLE IF NOT EXISTS subagent_configs (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      model TEXT NOT NULL,
      system_prompt TEXT,
      tools TEXT, -- JSON array
      enabled INTEGER DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    -- Tool configs table
    CREATE TABLE IF NOT EXISTS tool_configs (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      config TEXT NOT NULL, -- JSON string
      enabled INTEGER DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    -- Create indexes for better performance
    CREATE INDEX IF NOT EXISTS idx_files_project ON files(project_id);
    CREATE INDEX IF NOT EXISTS idx_folders_project ON folders(project_id);
    CREATE INDEX IF NOT EXISTS idx_messages_project ON chat_messages(project_id);
    CREATE INDEX IF NOT EXISTS idx_context_project ON ai_context(project_id);
    CREATE INDEX IF NOT EXISTS idx_tool_calls_project ON tool_calls(project_id);
    CREATE INDEX IF NOT EXISTS idx_task_plans_project ON task_plans(project_id);
  `);

  console.log('✅ Database schema initialized');
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
    console.log('🔒 Database connection closed');
  }
}

export function isDatabaseConnected(): boolean {
  return db !== null;
}
