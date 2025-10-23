# Aurora Architecture Documentation

## Overview

Aurora is a **desktop-first application** built with Next.js and Tauri, designed to be distributed to end users. This architectural decision has important implications for how we handle sensitive data like API keys.

## Key Architectural Principles

### 1. Desktop-First Design

Aurora is **NOT a web service** - it's a **desktop application** that users install and run locally on their machines. This means:

- ✅ Each user has their own installation
- ✅ Data is stored locally in SurrealDB
- ✅ No centralized server or backend
- ✅ Users provide their own API keys
- ✅ Complete privacy and data ownership

### 2. User-Managed API Keys

**Critical: API keys are NEVER hardcoded or distributed with the app.**

#### How It Works:

```
User Installation Flow:
1. User installs Aurora desktop app
2. User launches app, creates/opens a project
3. User goes to Settings → API Keys
4. User enters their own OpenAI/Anthropic/etc. keys
5. Keys are stored securely in local database
6. AI features work using user's keys
```

#### Storage Location:

```typescript
// API keys are stored in the project settings
Project.settings.api_keys = {
  openai: "user's key",
  anthropic: "user's key",
  perplexity: "user's key",
  openrouter: "user's key"
}
```

#### Security:

- Keys stored in local SurrealDB database
- Database is only accessible to the local user
- No keys transmitted over network (except to AI providers)
- Users can change/remove keys anytime
- Keys are masked in the UI (`sk-proj-abc...xyz1`)

### 3. Data Flow Architecture

```
┌─────────────────────────────────────────────────┐
│           Aurora Desktop App (Tauri)            │
├─────────────────────────────────────────────────┤
│                                                 │
│  ┌──────────────┐         ┌─────────────────┐ │
│  │   Next.js    │         │   SurrealDB     │ │
│  │   Frontend   │◄───────►│   (Local DB)    │ │
│  │              │         │                 │ │
│  │  - React UI  │         │  - Projects     │ │
│  │  - Settings  │         │  - Files        │ │
│  │  - Chat      │         │  - Messages     │ │
│  │  - Editors   │         │  - API Keys     │ │
│  └──────────────┘         └─────────────────┘ │
│         │                                       │
│         │ User's API Keys from DB               │
│         ▼                                       │
│  ┌──────────────────────────────────────────┐ │
│  │       Vercel AI SDK                      │ │
│  │  - Orchestrator Agent                    │ │
│  │  - Subagents                             │ │
│  │  - Tool System                           │ │
│  └──────────────────────────────────────────┘ │
│         │                                       │
└─────────┼───────────────────────────────────────┘
          │
          │ API Calls with User's Keys
          ▼
┌─────────────────────────────────────────────────┐
│         External AI Services                    │
│                                                 │
│  - OpenAI API                                  │
│  - Anthropic API                               │
│  - Perplexity API                              │
│  - OpenRouter API                              │
└─────────────────────────────────────────────────┘
```

## Implementation Details

### Settings UI (Phase 7 - Week 14)

The Settings page will include:

```typescript
// Settings Page Structure
Settings/
├── General
│   ├── Project Name
│   ├── Description
│   └── Theme
│
├── API Keys ⭐
│   ├── OpenAI API Key [input] [test] [save]
│   ├── Anthropic API Key [input] [test] [save]
│   ├── Perplexity API Key [input] [test] [save]
│   └── OpenRouter API Key [input] [test] [save]
│
├── Orchestrator Agent
│   ├── Model Provider [dropdown]
│   ├── Model [dropdown]
│   ├── Temperature [slider]
│   ├── Max Tokens [input]
│   └── System Prompt [textarea]
│
├── Subagents
│   └── [Configure each subagent individually]
│
└── Tools
    └── [Enable/disable and configure tools]
```

### API Key Usage in Code

```typescript
// When making AI API calls:
import { getAPIKeyForProvider } from "@/lib/api-keys";
import { openai } from "@ai-sdk/openai";

// Get the user's API key from database
const apiKey = await getAPIKeyForProvider(projectId, "openai");

if (!apiKey) {
  throw new Error("OpenAI API key not configured. Please add it in Settings.");
}

// Use the key with AI SDK
const model = openai("gpt-4o", {
  apiKey: apiKey, // User's key from database
});

const result = await generateText({
  model,
  prompt: "Hello!",
});
```

### Security Considerations

1. **No Keys in Code**: Never hardcode API keys anywhere
2. **No Keys in Env**: `.env` files are only for development
3. **Database-Only Storage**: Keys live in SurrealDB
4. **Local Only**: Database is not exposed to network
5. **User Control**: Users can view/edit/delete their keys anytime
6. **Masked Display**: Keys shown as `sk-abc...xyz` in UI

### Distribution Model

When you distribute Aurora to users:

```bash
# Build the desktop app
pnpm tauri:build

# This creates installers for Windows/Mac/Linux
# Users download and install
# No API keys included!
# Each user provides their own keys in Settings
```

## Environment Variables (Development Only)

The `.env.local` file is **ONLY for local development**:

```env
# Developer's local SurrealDB connection
SURREALDB_URL=http://127.0.0.1:8000/rpc
SURREALDB_NAMESPACE=aurora
SURREALDB_DATABASE=main

# Optional: Developer's test keys (not used in production)
DEV_OPENAI_API_KEY=sk-your-dev-key
```

These are:
- ❌ NOT distributed with the app
- ❌ NOT required for users
- ✅ Only for developer convenience during development

## File Storage Architecture

Another key decision: **All files are stored in the database, not the filesystem.**

### Why?

1. **Portability**: Projects can be exported/imported easily
2. **Consistency**: Same experience across Windows/Mac/Linux
3. **Version Control**: Built-in file history in database
4. **Search**: Full-text search across all files
5. **Simplicity**: No file path issues or permissions

### How It Works:

```typescript
// Files are database records
File {
  id: "file:123",
  project_id: "project:456",
  name: "README.md",
  type: "markdown",
  content: "# My Project\n\n...", // Full content
  path: "/docs/README.md",
  size: 1024,
  created_at: "2025-01-01T00:00:00Z",
  updated_at: "2025-01-02T00:00:00Z"
}
```

Users can:
- ✅ Upload files from their computer (imported to DB)
- ✅ Create files in the app (saved to DB)
- ✅ Edit files (Monaco/Markdown editors)
- ✅ Download/export files when needed
- ✅ Search across all file contents

## Why This Architecture?

### Advantages:

1. **User Privacy**: Everything local, no cloud dependency
2. **Offline-First**: Works without internet (except AI API calls)
3. **Cross-Platform**: Same experience everywhere
4. **Easy Distribution**: Just ship the binary, users add keys
5. **Scalable**: Database handles millions of files efficiently
6. **Secure**: No API key leakage or centralized attack surface

### Trade-offs:

1. Users must provide their own API keys (acceptable for power users)
2. Users must install SurrealDB (we'll bundle it with Tauri eventually)
3. No file sync across devices (future: optional cloud sync)

## Future Enhancements

### Phase 2: SurrealDB Bundling
- Bundle SurrealDB binary with Tauri app
- Auto-start database when app launches
- Users don't need to install SurrealDB separately

### Phase 3: Key Import/Export
- Export/import project with option to include/exclude keys
- Share projects without sharing keys
- Team collaboration features

### Phase 4: Optional Cloud Sync
- Optional: Sync projects to user's own cloud storage
- Keys never synced to cloud
- End-to-end encryption for project data

## Summary

Aurora is a **desktop application** where:
- ✅ Users own their data
- ✅ Users provide their own API keys via Settings UI
- ✅ API keys stored locally in database
- ✅ No hardcoded keys anywhere
- ✅ Complete privacy and security

This architecture is **correct for a distributed desktop app** and requires NO major changes to what we've built. We just need to build the Settings UI in Phase 7 for users to input their keys!
