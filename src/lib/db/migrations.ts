import { getDatabase } from "./sqlite-client";

/**
 * Initialize database tables and schema
 * Note: With SQLite, schema is auto-created in sqlite-client.ts
 * This function is kept for compatibility but does nothing
 */
export async function runMigrations(): Promise<void> {
  const db = await getDatabase();
  
  // Schema is already initialized in sqlite-client.ts
  console.log("✅ Database schema already initialized (SQLite)");
  return;
  
  /* Old SurrealDB migrations - kept for reference
  try {
    console.log("Running database migrations...");

    // Create Projects table
    await db.query(`
      DEFINE TABLE projects SCHEMAFULL;
      DEFINE FIELD name ON projects TYPE string ASSERT $value != NONE;
      DEFINE FIELD description ON projects TYPE string;
      DEFINE FIELD created_at ON projects TYPE datetime DEFAULT time::now();
      DEFINE FIELD updated_at ON projects TYPE datetime DEFAULT time::now();
      DEFINE FIELD settings ON projects TYPE object;
      DEFINE INDEX projects_name ON projects FIELDS name;
    `);

    // Create Files table
    await db.query(`
      DEFINE TABLE files SCHEMAFULL;
      DEFINE FIELD project_id ON files TYPE record(projects) ASSERT $value != NONE;
      DEFINE FIELD name ON files TYPE string ASSERT $value != NONE;
      DEFINE FIELD type ON files TYPE string ASSERT $value != NONE;
      DEFINE FIELD content ON files TYPE string;
      DEFINE FIELD path ON files TYPE string ASSERT $value != NONE;
      DEFINE FIELD parent_folder_id ON files TYPE option<record(folders)>;
      DEFINE FIELD size ON files TYPE number DEFAULT 0;
      DEFINE FIELD created_at ON files TYPE datetime DEFAULT time::now();
      DEFINE FIELD updated_at ON files TYPE datetime DEFAULT time::now();
      DEFINE INDEX files_project ON files FIELDS project_id;
      DEFINE INDEX files_path ON files FIELDS project_id, path;
    `);

    // Create Folders table
    await db.query(`
      DEFINE TABLE folders SCHEMAFULL;
      DEFINE FIELD project_id ON folders TYPE record(projects) ASSERT $value != NONE;
      DEFINE FIELD name ON folders TYPE string ASSERT $value != NONE;
      DEFINE FIELD path ON folders TYPE string ASSERT $value != NONE;
      DEFINE FIELD parent_id ON folders TYPE option<record(folders)>;
      DEFINE FIELD created_at ON folders TYPE datetime DEFAULT time::now();
      DEFINE FIELD updated_at ON folders TYPE datetime DEFAULT time::now();
      DEFINE INDEX folders_project ON folders FIELDS project_id;
      DEFINE INDEX folders_path ON folders FIELDS project_id, path;
    `);

    // Create Chat Messages table
    await db.query(`
      DEFINE TABLE chat_messages SCHEMAFULL;
      DEFINE FIELD project_id ON chat_messages TYPE record(projects) ASSERT $value != NONE;
      DEFINE FIELD role ON chat_messages TYPE string ASSERT $value != NONE;
      DEFINE FIELD content ON chat_messages TYPE string;
      DEFINE FIELD parts ON chat_messages TYPE array;
      DEFINE FIELD tool_calls ON chat_messages TYPE array;
      DEFINE FIELD timestamp ON chat_messages TYPE datetime DEFAULT time::now();
      DEFINE INDEX messages_project ON chat_messages FIELDS project_id;
      DEFINE INDEX messages_timestamp ON chat_messages FIELDS project_id, timestamp;
    `);

    // Create AI Context table
    await db.query(`
      DEFINE TABLE ai_context SCHEMAFULL;
      DEFINE FIELD project_id ON ai_context TYPE record(projects) ASSERT $value != NONE;
      DEFINE FIELD context_type ON ai_context TYPE string ASSERT $value != NONE;
      DEFINE FIELD title ON ai_context TYPE string ASSERT $value != NONE;
      DEFINE FIELD content ON ai_context TYPE string;
      DEFINE FIELD metadata ON ai_context TYPE object;
      DEFINE FIELD created_at ON ai_context TYPE datetime DEFAULT time::now();
      DEFINE FIELD updated_at ON ai_context TYPE datetime DEFAULT time::now();
      DEFINE INDEX context_project ON ai_context FIELDS project_id;
      DEFINE INDEX context_type ON ai_context FIELDS project_id, context_type;
    `);

    // Create Tool Calls table
    await db.query(`
      DEFINE TABLE tool_calls SCHEMAFULL;
      DEFINE FIELD project_id ON tool_calls TYPE record(projects) ASSERT $value != NONE;
      DEFINE FIELD tool_name ON tool_calls TYPE string ASSERT $value != NONE;
      DEFINE FIELD tool_call_id ON tool_calls TYPE string ASSERT $value != NONE;
      DEFINE FIELD inputs ON tool_calls TYPE object;
      DEFINE FIELD outputs ON tool_calls TYPE option<flexible>;
      DEFINE FIELD status ON tool_calls TYPE string ASSERT $value != NONE;
      DEFINE FIELD error ON tool_calls TYPE string;
      DEFINE FIELD duration_ms ON tool_calls TYPE number;
      DEFINE FIELD timestamp ON tool_calls TYPE datetime DEFAULT time::now();
      DEFINE INDEX toolcalls_project ON tool_calls FIELDS project_id;
      DEFINE INDEX toolcalls_timestamp ON tool_calls FIELDS project_id, timestamp;
    `);

    // Create Task Plans table
    await db.query(`
      DEFINE TABLE task_plans SCHEMAFULL;
      DEFINE FIELD project_id ON task_plans TYPE record(projects) ASSERT $value != NONE;
      DEFINE FIELD title ON task_plans TYPE string ASSERT $value != NONE;
      DEFINE FIELD description ON task_plans TYPE string;
      DEFINE FIELD steps ON task_plans TYPE array;
      DEFINE FIELD status ON task_plans TYPE string ASSERT $value != NONE;
      DEFINE FIELD created_at ON task_plans TYPE datetime DEFAULT time::now();
      DEFINE FIELD updated_at ON task_plans TYPE datetime DEFAULT time::now();
      DEFINE FIELD completed_at ON task_plans TYPE option<datetime>;
      DEFINE INDEX plans_project ON task_plans FIELDS project_id;
      DEFINE INDEX plans_status ON task_plans FIELDS project_id, status;
    `);

    // Create Subagent Config table
    await db.query(`
      DEFINE TABLE subagent_configs SCHEMAFULL;
      DEFINE FIELD project_id ON subagent_configs TYPE record(projects) ASSERT $value != NONE;
      DEFINE FIELD type ON subagent_configs TYPE string ASSERT $value != NONE;
      DEFINE FIELD name ON subagent_configs TYPE string ASSERT $value != NONE;
      DEFINE FIELD enabled ON subagent_configs TYPE bool DEFAULT true;
      DEFINE FIELD model_provider ON subagent_configs TYPE string;
      DEFINE FIELD model ON subagent_configs TYPE string;
      DEFINE FIELD system_prompt ON subagent_configs TYPE string;
      DEFINE FIELD temperature ON subagent_configs TYPE number;
      DEFINE FIELD max_tokens ON subagent_configs TYPE number;
      DEFINE FIELD available_tools ON subagent_configs TYPE array;
      DEFINE FIELD created_at ON subagent_configs TYPE datetime DEFAULT time::now();
      DEFINE FIELD updated_at ON subagent_configs TYPE datetime DEFAULT time::now();
      DEFINE INDEX subagent_project ON subagent_configs FIELDS project_id;
    `);

    // Create Tool Config table
    await db.query(`
      DEFINE TABLE tool_configs SCHEMAFULL;
      DEFINE FIELD project_id ON tool_configs TYPE record(projects) ASSERT $value != NONE;
      DEFINE FIELD tool_name ON tool_configs TYPE string ASSERT $value != NONE;
      DEFINE FIELD enabled ON tool_configs TYPE bool DEFAULT true;
      DEFINE FIELD requires_confirmation ON tool_configs TYPE bool DEFAULT false;
      DEFINE FIELD settings ON tool_configs TYPE object;
      DEFINE FIELD created_at ON tool_configs TYPE datetime DEFAULT time::now();
      DEFINE FIELD updated_at ON tool_configs TYPE datetime DEFAULT time::now();
      DEFINE INDEX toolconfig_project ON tool_configs FIELDS project_id;
      DEFINE INDEX toolconfig_name ON tool_configs FIELDS project_id, tool_name;
    `);

    console.log("✅ Database migrations completed successfully");
  } catch (error) {
    console.error("❌ Database migration failed:", error);
    throw error;
  }
  */
}

/**
 * Seed initial data for testing
 * Note: With SQLite, use ProjectService.create() instead
 */
export async function seedDatabase(): Promise<void> {
  console.log("✅ Database seeding skipped (use ProjectService.create() instead)");
  return;
}
