# Storage Architecture Plan

## 📊 Current Status Assessment

### ✅ Phases Completed

**Phase 1: Foundation Setup** - 80% Complete
- ✅ Next.js 15 with TypeScript
- ✅ Project structure
- ✅ Dependencies installed
- ❌ Database not initialized (intentional - see new plan)

**Phase 2: Core UI & Navigation** - 70% Complete
- ✅ Three-panel layout
- ✅ File tree UI component
- ✅ Code editor (Monaco)
- ✅ Basic navigation
- ❌ File operations (not connected to storage)

**Phase 3: AI Orchestration** - 40% Complete
- ✅ Tool definitions (15 built-in tools)
- ✅ Tool registry system
- ✅ Agent configuration
- ❌ Actual file operations implementation
- ❌ Context management storage
- ❌ Tool execution with real data

**Phase 7 (3.5): Settings System** - 100% Complete
- ✅ All settings pages
- ✅ Agent/subagent configuration
- ✅ Tool selection UI
- ✅ Custom tools creation
- ✅ API key management
- ✅ Hybrid subagent architecture

### 🎯 Next Steps to Complete Current Development

1. ✅ Database Architecture Decision (this document!)
2. ⏳ Database integration and initialization
3. ⏳ Implement actual file operations
4. ⏳ Context notes storage
5. ⏳ Agent switching UI in chat
6. ⏳ Testing with real API keys

---

## 🤔 The Critical Problem

### Webapp vs Desktop: Different Capabilities

#### Web App (Running in Browser)
**Limitations:**
- ❌ Cannot access local file system directly
- ❌ Cannot read/write real project files on user's computer
- ❌ Limited local database support (IndexedDB, WebSQL deprecated)
- ❌ Refresh required to see file changes made outside browser
- ❌ No persistent file handles

**Capabilities:**
- ✅ Can use cloud databases (Supabase, PostgreSQL, etc.)
- ✅ Can store data in browser storage (limited)
- ✅ Can make API calls to backend
- ✅ Can upload files (user must select them)

#### Desktop App (Tauri)
**Capabilities:**
- ✅ Full file system access via Tauri APIs
- ✅ Can read/write any files on computer
- ✅ Can use local databases (SQLite, SurrealDB)
- ✅ Can watch file changes automatically
- ✅ Native OS integration

**Limitations:**
- ❌ Requires app installation
- ❌ Platform-specific builds
- ❌ More complex distribution

### The Confusion Problem

**Two Types of "Files":**

1. **Real Project Files** (User's actual code)
   - Live on user's file system
   - Managed by external tools (IDE, git, etc.)
   - Aurora needs to READ and EDIT these
   - Example: `/Users/john/my-project/src/app.ts`

2. **Aurora's Database** (Aurora's internal data)
   - Projects metadata
   - Chat history
   - Context notes
   - Agent configurations
   - Tool execution logs
   - Example: Aurora's own database storing project info

**The Question:** How do we handle both without confusion?

---

## 💡 Recommended Solution: Dual-Mode Architecture

### Option 1: Desktop-First Approach (RECOMMENDED)

**Focus on desktop app with full capabilities, web app as viewer**

#### Desktop Mode (Full Features)
```
User's File System (Real Project)
├── my-project/
│   ├── src/
│   │   ├── app.ts
│   │   ├── utils.ts
│   └── package.json

Aurora's Local Database (SQLite/Better-SQLite3)
├── projects table
│   ├── id: "proj_1"
│   ├── name: "My Project"
│   ├── path: "/Users/john/my-project"  ← LINKS to real files
│   └── created_at: ...
├── chat_messages table
├── context_notes table
├── agent_configs table
└── tool_logs table
```

**How It Works:**
1. User opens Aurora desktop app
2. User selects "Open Project Folder"
3. Aurora stores project PATH in database
4. Aurora reads/writes REAL files via Tauri APIs
5. Database stores metadata, chat, context
6. File changes auto-refresh via file watcher

#### Web Mode (Limited Features)
```
Cloud Database (Supabase)
├── projects table
│   ├── id: "proj_1"
│   ├── name: "My Project"
│   ├── files_storage: "virtual"  ← Files stored IN database
│   └── created_at: ...
├── files table (VIRTUAL file system)
│   ├── project_id
│   ├── path: "/src/app.ts"
│   ├── content: "const app = ..."  ← Content stored here
│   └── type: "file"
├── chat_messages table
├── context_notes table
└── agent_configs table
```

**How It Works:**
1. User visits web app
2. User configures Supabase connection
3. Aurora creates virtual file system in database
4. Files are stored AS DATA in database (not real files)
5. User can export/import projects as .zip
6. Limited to cloud storage only

### Option 2: Cloud-First Approach (Alternative)

**Focus on cloud, desktop syncs to cloud**

**Not recommended because:**
- Requires internet connection
- Higher cost (cloud database usage)
- More complex sync logic
- Privacy concerns (user data in cloud)

---

## 🎯 Recommended Architecture: Desktop-First

### Design Principles

1. **Separation of Concerns**
   - Aurora Database: Stores Aurora-specific data (chat, context, configs)
   - User File System: Stores actual project files
   - Clear distinction prevents confusion

2. **Desktop = Primary Platform**
   - Full file system access
   - Local database (Better-SQLite3)
   - Native performance
   - No internet required

3. **Web = Companion/Viewer**
   - Cloud database (Supabase optional)
   - Virtual file system (files in DB)
   - Project export/import
   - Limited editing capabilities

### Storage Strategy

#### What Goes in Aurora's Database?

**Desktop Mode (Better-SQLite3):**
```sql
-- PROJECT METADATA (not the files themselves)
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  root_path TEXT NOT NULL,        -- Path to real files: "/Users/john/project"
  description TEXT,
  created_at DATETIME,
  updated_at DATETIME,
  settings JSON                    -- Project-specific settings
);

-- CHAT HISTORY
CREATE TABLE chat_messages (
  id TEXT PRIMARY KEY,
  project_id TEXT REFERENCES projects(id),
  role TEXT,                       -- 'user', 'assistant', 'system', 'tool'
  content TEXT,
  metadata JSON,                   -- Tool calls, timestamps, etc.
  created_at DATETIME
);

-- CONTEXT NOTES (working memory)
CREATE TABLE context_notes (
  id TEXT PRIMARY KEY,
  project_id TEXT REFERENCES projects(id),
  title TEXT,
  content TEXT,
  tags JSON,
  created_at DATETIME,
  updated_at DATETIME
);

-- AGENT CONFIGURATIONS
CREATE TABLE agent_configs (
  id TEXT PRIMARY KEY,
  project_id TEXT REFERENCES projects(id),
  name TEXT,
  type TEXT,                       -- 'orchestrator', 'subagent'
  provider TEXT,
  model TEXT,
  settings JSON,
  selected_tools JSON,
  enabled BOOLEAN,
  created_at DATETIME,
  updated_at DATETIME
);

-- CUSTOM TOOLS
CREATE TABLE custom_tools (
  id TEXT PRIMARY KEY,
  project_id TEXT REFERENCES projects(id),
  name TEXT,
  description TEXT,
  input_schema JSON,
  execution_code TEXT,
  created_at DATETIME,
  updated_at DATETIME
);

-- API KEYS (encrypted)
CREATE TABLE api_keys (
  id TEXT PRIMARY KEY,
  project_id TEXT REFERENCES projects(id),
  provider TEXT,
  key_name TEXT,
  encrypted_key TEXT,
  is_active BOOLEAN,
  last_validated DATETIME,
  created_at DATETIME
);

-- TOOL EXECUTION LOGS
CREATE TABLE tool_logs (
  id TEXT PRIMARY KEY,
  project_id TEXT REFERENCES projects(id),
  tool_name TEXT,
  inputs JSON,
  outputs JSON,
  duration_ms INTEGER,
  status TEXT,
  created_at DATETIME
);

-- FILE SYSTEM CACHE (optional, for performance)
CREATE TABLE file_cache (
  id TEXT PRIMARY KEY,
  project_id TEXT REFERENCES projects(id),
  file_path TEXT,                 -- Relative path: "/src/app.ts"
  content_hash TEXT,              -- For change detection
  last_indexed DATETIME
);
```

**Web Mode (Supabase):**
```sql
-- Same tables as desktop, PLUS:

-- VIRTUAL FILE SYSTEM (files stored in DB)
CREATE TABLE virtual_files (
  id TEXT PRIMARY KEY,
  project_id TEXT REFERENCES projects(id),
  path TEXT NOT NULL,             -- Virtual path: "/src/app.ts"
  content TEXT,                   -- Actual file content stored here
  type TEXT,                      -- 'file' or 'folder'
  mime_type TEXT,
  size INTEGER,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  UNIQUE(project_id, path)
);
```

#### What Stays on User's File System?

**Desktop Mode Only:**
```
/Users/john/my-actual-project/
├── src/
│   ├── app.ts              ← Real file, Aurora reads via Tauri
│   ├── utils.ts            ← Real file, Aurora edits via Tauri
│   └── components/
├── package.json
├── README.md
└── .gitignore

Aurora NEVER copies these into database!
Aurora stores the PATH and reads on-demand.
```

**Web Mode:**
- No access to user's file system
- All "files" are virtual (stored in database)
- User can upload files (content goes to DB)
- User can download project as .zip

---

## 🛠️ Implementation Details

### Desktop Mode: File Operations

#### Reading Files (Tauri API)

```typescript
// Tauri Command
#[tauri::command]
async fn read_project_file(project_path: String, relative_path: String) -> Result<String, String> {
    let full_path = Path::new(&project_path).join(&relative_path);
    fs::read_to_string(full_path)
        .map_err(|e| e.to_string())
}

// Frontend
import { invoke } from '@tauri-apps/api/core';

async function readFile(projectId: string, relativePath: string) {
  // Get project root path from database
  const project = await db.projects.get(projectId);
  
  // Read actual file via Tauri
  const content = await invoke('read_project_file', {
    projectPath: project.root_path,
    relativePath: relativePath
  });
  
  return content;
}
```

#### Writing Files (Tauri API)

```typescript
#[tauri::command]
async fn write_project_file(
    project_path: String,
    relative_path: String,
    content: String
) -> Result<(), String> {
    let full_path = Path::new(&project_path).join(&relative_path);
    fs::write(full_path, content).map_err(|e| e.to_string())
}

// Frontend
async function writeFile(projectId: string, relativePath: string, content: string) {
  const project = await db.projects.get(projectId);
  
  await invoke('write_project_file', {
    projectPath: project.root_path,
    relativePath,
    content
  });
  
  // Optional: Update cache
  await db.file_cache.upsert({
    project_id: projectId,
    file_path: relativePath,
    content_hash: hashContent(content),
    last_indexed: new Date()
  });
}
```

#### Watching File Changes

```rust
#[tauri::command]
async fn watch_project_folder(project_path: String, window: Window) {
    let (tx, rx) = channel();
    let mut watcher = watcher(tx, Duration::from_secs(1)).unwrap();
    
    watcher.watch(&project_path, RecursiveMode::Recursive).unwrap();
    
    loop {
        match rx.recv() {
            Ok(event) => {
                // Emit event to frontend
                window.emit("file-changed", event).unwrap();
            }
            Err(e) => break,
        }
    }
}
```

### Web Mode: Virtual File System

```typescript
// Supabase client
import { createClient } from '@supabase/supabase-js';

async function readVirtualFile(projectId: string, path: string) {
  const { data, error } = await supabase
    .from('virtual_files')
    .select('content')
    .eq('project_id', projectId)
    .eq('path', path)
    .single();
    
  if (error) throw error;
  return data.content;
}

async function writeVirtualFile(projectId: string, path: string, content: string) {
  const { error } = await supabase
    .from('virtual_files')
    .upsert({
      project_id: projectId,
      path,
      content,
      updated_at: new Date().toISOString()
    });
    
  if (error) throw error;
}
```

---

## 📋 User Onboarding Flow

### Desktop App: First Launch

```
1. User launches Aurora desktop app
2. App shows: "Initialize Aurora"
   
   [Create Local Database]
   - Uses Better-SQLite3
   - Stored at: ~/.aurora/aurora.db
   - Encrypted with user password
   
3. User clicks "Open Project"
4. System file picker opens
5. User selects project folder
6. Aurora stores project path in database
7. Aurora scans folder structure (non-blocking)
8. User can start chatting
```

### Web App: First Visit

```
1. User visits Aurora web app
2. App shows: "Connect Storage"
   
   Option A: [Use Supabase]
   - Enter Supabase URL
   - Enter Supabase API key
   - Aurora tests connection
   - Aurora creates tables if needed
   
   Option B: [Local Demo Mode]
   - Use browser IndexedDB
   - Limited storage (50MB)
   - No persistence across devices
   
3. User selects option
4. App initializes
5. User can create virtual projects
```

---

## 🔒 Security & Privacy

### Desktop Mode
- ✅ All data stays local
- ✅ Database encrypted with user password
- ✅ API keys stored encrypted
- ✅ No telemetry by default
- ✅ User controls all data

### Web Mode
- ⚠️ Data stored in user's Supabase account
- ⚠️ User responsible for security
- ⚠️ API keys encrypted but in cloud
- ✅ User controls Supabase instance
- ✅ No data on Aurora servers

---

## 🚀 Implementation Phases

### Phase A: Database Setup (Week 1)
- ✅ Choose Better-SQLite3 for desktop
- ✅ Create database schema
- ✅ Create database initialization code
- ✅ Add encryption for sensitive data
- ✅ Create database migration system

### Phase B: Tauri File Operations (Week 1-2)
- ✅ Implement Tauri commands for file I/O
- ✅ Add file watcher
- ✅ Create file system abstraction layer
- ✅ Test with real project folders

### Phase C: Tool Integration (Week 2)
- ✅ Connect file tools to Tauri APIs
- ✅ Connect context tools to database
- ✅ Add tool execution logging
- ✅ Test all 15 built-in tools

### Phase D: Web Mode (Optional, Week 3-4)
- ⏳ Implement Supabase integration
- ⏳ Create virtual file system
- ⏳ Add project import/export
- ⏳ Limit features appropriately

---

## ✅ Testing Plan

### Desktop Mode Testing
1. Create test project with sample files
2. Test all file operations (read, write, create, delete)
3. Test agent creating and editing files
4. Test context notes storage
5. Test chat history persistence
6. Test project switching
7. Test file watcher

### Web Mode Testing (if implemented)
1. Test Supabase connection
2. Test virtual file CRUD
3. Test project export/import
4. Test storage limits

---

## 📊 Comparison Matrix

| Feature | Desktop Mode | Web Mode |
|---------|-------------|----------|
| **Real File Access** | ✅ Full | ❌ No |
| **Local Database** | ✅ SQLite | ❌ No |
| **Cloud Database** | ⏳ Optional | ✅ Required |
| **Offline Work** | ✅ Yes | ❌ No |
| **Auto File Sync** | ✅ Yes | ❌ No |
| **Installation** | Required | Not required |
| **Performance** | ⚡ Fast | 🐌 Slower |
| **Storage Size** | 💾 Unlimited | 📦 Limited |
| **Privacy** | 🔒 Full | ⚠️ Depends |

---

## 🎯 Recommendation

**PRIMARY: Desktop-First with Better-SQLite3**

**Reasons:**
1. ✅ Full file system access (critical for code editing)
2. ✅ Local database (no cloud dependency)
3. ✅ Better performance
4. ✅ Complete privacy
5. ✅ Offline capability
6. ✅ No confusion (clear separation: DB = metadata, FS = files)

**SECONDARY: Web Mode (Optional)**
- For users who want to try without installing
- Limited feature set
- Virtual file system only
- Good for demos and simple use cases

**NOT RECOMMENDED: Cloud-First**
- Requires internet
- Privacy concerns
- Higher costs
- Sync complexity

---

## 📝 Summary

### Clear Separation
- **Aurora Database**: Chat, context, configs, logs
- **User File System**: Actual project files (desktop only)
- **Virtual Files**: Files stored in DB (web only)

### Implementation Order
1. ✅ Implement desktop with Better-SQLite3
2. ✅ Connect file tools to Tauri APIs
3. ✅ Test thoroughly with real projects
4. ⏳ Optionally add web mode later

### Next Immediate Steps
1. Install Better-SQLite3
2. Create database schema and initialization
3. Implement Tauri file commands
4. Connect tools to database and file system
5. Test end-to-end

**Ready to proceed?** 🚀
