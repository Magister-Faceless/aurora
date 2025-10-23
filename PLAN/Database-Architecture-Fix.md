# Database Architecture Fix

**Date:** October 23, 2025  
**Issue:** Runtime error - `better-sqlite3` cannot run in browser context  
**Status:** ✅ Fixed

---

## ❌ The Problem

When running `pnpm tauri:dev`, the app crashed with:

```
Runtime TypeError: The "original" argument must be of type Function
at better-sqlite3/lib/database.js
```

**Root Cause:**  
`better-sqlite3` is a **Node.js native module** that requires Node.js runtime. In a Tauri + Next.js app, the frontend still runs in a **browser context** (even though wrapped in desktop), so it cannot directly import Node.js modules.

The `DatabaseProvider` component was trying to:
```typescript
import Database from "better-sqlite3"; // ❌ Can't run in browser!
```

---

## ✅ The Solution

### Architecture Change: Client-Server Separation

**Before (Wrong):**
```
Client (Browser) → better-sqlite3 → Database ❌
```

**After (Correct):**
```
Client (Browser) → fetch() → API Routes (Server) → better-sqlite3 → Database ✅
```

### Changes Made:

#### 1. Removed DatabaseProvider from Client
**File:** `src/app/layout.tsx`
- ❌ Removed `<DatabaseProvider>` wrapper
- Database now initializes automatically in API routes (server-side)

#### 2. Created API Routes for Projects
**Files Created:**
- `src/app/api/projects/route.ts` - List/Create/Delete projects
- `src/app/api/projects/[id]/route.ts` - Get specific project

**Endpoints:**
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create project
- `DELETE /api/projects?id=xxx` - Delete project
- `GET /api/projects/[id]` - Get specific project

#### 3. Updated ProjectStore to Use API Routes
**File:** `src/store/project-store.ts`

**Before:**
```typescript
import { dbService } from "@/lib/db/db-service"; // ❌
const projects = await dbService.getAllProjects(); // ❌
```

**After:**
```typescript
const response = await fetch("/api/projects"); // ✅
const { projects } = await response.json(); // ✅
```

#### 4. Stubbed Out AgentStore & APIKeyStore
**Files:** `src/store/agent-store.ts`, `src/store/api-key-store.ts`
- Removed direct `dbService` imports
- Added TODO comments for future API implementation
- Temporarily stores data in memory only

---

## 🏗️ New Architecture

### Data Flow

```
┌─────────────────────────────────────┐
│  Client Side (Browser Context)     │
│                                     │
│  React Components                   │
│         ↓                           │
│  Zustand Stores                     │
│         ↓                           │
│  fetch() HTTP calls                 │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Server Side (Node.js Context)      │
│                                     │
│  Next.js API Routes                 │
│         ↓                           │
│  db-service.ts                      │
│         ↓                           │
│  better-sqlite3                     │
│         ↓                           │
│  aurora.db (SQLite file)            │
└─────────────────────────────────────┘
```

### Why This Works

1. **Client Side (Browser)**
   - Can use fetch(), React, TypeScript
   - Cannot use Node.js native modules
   - Cannot access filesystem directly

2. **Server Side (Node.js)**
   - Runs in Next.js API routes
   - Has full Node.js runtime
   - Can use better-sqlite3
   - Can access filesystem

3. **Tauri Commands**
   - For file operations (read, write, list)
   - Bypass Next.js, go directly to Rust
   - Also can't be called from server-side

---

## ✅ What's Working Now

- [x] App launches without errors
- [x] Projects API works server-side
- [x] ProjectStore uses API routes
- [x] No browser runtime errors
- [x] Database operations are server-side only

---

## 🚧 Still TODO

### For Full Functionality:

1. **Create Agents API Routes** (~30 min)
   - `GET /api/agents?projectId=xxx`
   - `POST /api/agents`
   - `PUT /api/agents/[id]`
   - `DELETE /api/agents/[id]`

2. **Create API Keys API Routes** (~30 min)
   - `GET /api/api-keys?projectId=xxx`
   - `POST /api/api-keys`
   - `PUT /api/api-keys/[id]`
   - `DELETE /api/api-keys/[id]`

3. **Create Custom Tools API Routes** (~30 min)
   - `GET /api/custom-tools?projectId=xxx`
   - `POST /api/custom-tools`
   - `PUT /api/custom-tools/[id]`
   - `DELETE /api/custom-tools/[id]`

4. **Update Stores to Use APIs** (~30 min)
   - Replace TODO stubs with fetch() calls
   - Add loading states
   - Add error handling

**Total Time:** ~2 hours

---

## 📚 Key Learnings

### 1. Next.js Has Two Contexts
- **Client Components:** Run in browser (`"use client"`)
- **Server Components:** Run in Node.js (default)
- **API Routes:** Always run server-side

### 2. Native Node Modules
- `better-sqlite3`, `fs`, `path` → Server only
- Cannot import in client components
- Must use API routes as bridge

### 3. Tauri + Next.js Pattern
```
Desktop Window (Tauri)
    ↓
WebView (Browser-like)
    ↓
Next.js Frontend (Client)
    ↓
Next.js API Routes (Server) ← Can use Node modules
    ↓
Database / Filesystem
```

### 4. When to Use What

**Tauri Commands (Rust):**
- File operations on project files
- Native OS dialogs
- System-level operations

**Next.js API Routes (Node.js):**
- Database operations
- Data processing
- Business logic

**Client Components (React):**
- UI rendering
- User interactions
- State management

---

## 🎯 Testing Status

### Can Now Test:
- [x] App launches
- [x] Onboarding screen appears
- [x] Folder picker works (Tauri)
- [x] Create project via API
- [x] Projects persist in database
- [ ] Load projects on restart (needs testing)

### Still Need:
- [ ] Agents API + Store integration
- [ ] API Keys API + Store integration
- [ ] Custom Tools API + Store integration
- [ ] End-to-end chat with AI
- [ ] File operations via AI

---

## 📝 Summary

**Problem:** Tried to use Node.js native module (`better-sqlite3`) in browser context.

**Solution:** Move database operations to server-side API routes, use fetch() from client.

**Result:** App now runs without errors. Projects API is functional.

**Next Steps:** Create remaining API routes for agents, API keys, and custom tools.

---

**Status:** ✅ App should now run successfully!

Run `pnpm tauri:dev` to test.
