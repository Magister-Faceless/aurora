# Aurora Setup Guide

This guide will help you set up the Aurora development environment from scratch.

## Prerequisites

Before you begin, ensure you have the following installed:

### 1. Node.js and Package Manager
- **Node.js 18+**: Download from [nodejs.org](https://nodejs.org/)
- **pnpm** (recommended) or npm:
  ```bash
  npm install -g pnpm
  ```

### 2. Rust (for Tauri)
- Install Rust from [rustup.rs](https://rustup.rs/)
- On Windows, you'll also need:
  - Microsoft Visual Studio C++ Build Tools
  - WebView2 (usually pre-installed on Windows 10/11)

### 3. SurrealDB
- Download from [surrealdb.com](https://surrealdb.com/install)
- Or install via command:
  ```bash
  # Windows (PowerShell)
  iwr https://windows.surrealdb.com -useb | iex
  
  # macOS/Linux
  curl -sSf https://install.surrealdb.com | sh
  ```

## Step-by-Step Setup

### Step 1: Install Dependencies

Navigate to the project directory and install Node.js dependencies:

```bash
cd c:\Users\netfl\OneDrive\Desktop\Aurora
pnpm install
# or
npm install
```

### Step 2: Set Up Environment Variables (Development Only)

1. Copy the example environment file:
   ```bash
   copy .env.example .env.local
   # or on macOS/Linux
   cp .env.example .env.local
   ```

2. The `.env.local` file only needs SurrealDB connection info for development:
   ```env
   # SurrealDB Connection (default values)
   SURREALDB_URL=http://127.0.0.1:8000/rpc
   SURREALDB_NAMESPACE=aurora
   SURREALDB_DATABASE=main
   ```

**Important Note**: API keys for AI services are **NOT** set in environment variables. Since Aurora is a desktop app that will be distributed to users, each user will provide their own API keys through the **Settings UI** in the application (Phase 7). This ensures:
- ✅ Users own their API keys
- ✅ No hardcoded keys in the app
- ✅ Keys are stored securely in the local database
- ✅ Each user can use their own AI providers

For now (during early development), you can optionally add test keys to `.env.local` with the `DEV_` prefix, but these won't be used in production builds.

### Step 3: Start SurrealDB

Open a new terminal and start SurrealDB:

```bash
surreal start --log trace --user root --pass root memory
```

**Note**: This starts SurrealDB in memory mode. For persistent storage, use:
```bash
surreal start --log trace --user root --pass root file://aurora.db
```

Keep this terminal running while you develop.

### Step 4: Initialize the Database

In another terminal, you'll need to run migrations (this will be automated in the future):

```bash
# We'll create a script for this soon
# For now, the app will auto-create tables on first run
```

### Step 5: Run the Development Server

Choose one of the following:

#### Option A: Web Development (Next.js only)
```bash
pnpm dev
# or
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

#### Option B: Desktop Development (Tauri + Next.js)
```bash
pnpm tauri:dev
# or
npm run tauri:dev
```

This will:
1. Start the Next.js development server
2. Build the Rust backend
3. Launch the desktop application

**First Run Note**: The first Tauri build will take 5-10 minutes as it downloads and compiles dependencies. Subsequent runs will be much faster.

## Development Workflow

### Project Structure

```
Aurora/
├── src/                    # Next.js source code
│   ├── app/               # Next.js 15 app directory
│   ├── components/        # React components
│   ├── lib/              # Utilities, DB, AI logic
│   ├── store/            # Zustand state management
│   └── hooks/            # Custom React hooks
├── src-tauri/            # Tauri (Rust) backend
│   ├── src/              # Rust source code
│   └── tauri.conf.json   # Tauri configuration
├── PLAN/                 # Project planning documents
└── REFERENCES/           # Reference documentation
```

### Common Commands

```bash
# Development
pnpm dev                  # Run Next.js dev server
pnpm tauri:dev           # Run desktop app in dev mode

# Building
pnpm build               # Build Next.js for production
pnpm tauri:build         # Build desktop app for production

# Code Quality
pnpm lint                # Run ESLint
pnpm type-check          # Run TypeScript checker
```

### Database Management

To connect to the running SurrealDB instance:

```bash
surreal sql --endpoint http://localhost:8000 --username root --password root --namespace aurora --database main
```

Common queries:
```sql
-- List all tables
INFO FOR DB;

-- View projects
SELECT * FROM projects;

-- View files
SELECT * FROM files;

-- Clear a table
DELETE files;
```

## Troubleshooting

### Port Already in Use
If port 3000 or 8000 is already in use:

```bash
# For Next.js (port 3000)
pnpm dev --port 3001

# For SurrealDB, stop other instances:
# Find process using port 8000
netstat -ano | findstr :8000
taskkill /F /PID <process-id>
```

### Tauri Build Errors

1. **Rust not found**: Ensure Rust is installed and in your PATH
   ```bash
   rustc --version
   ```

2. **WebView2 missing** (Windows): Download from [Microsoft](https://developer.microsoft.com/microsoft-edge/webview2/)

3. **Build tools missing** (Windows): Install Visual Studio Build Tools

### Database Connection Errors

1. Ensure SurrealDB is running:
   ```bash
   curl http://localhost:8000/health
   ```

2. Check credentials match in `.env.local` and the surreal start command

### Node Module Errors

```bash
# Clear and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

## Next Steps

1. **Phase 1 Complete** ✅
   - Project initialized
   - Database schema created
   - Basic UI components ready
   - Tauri wrapper configured

2. **Phase 2 Next** 📝
   - Build main layout structure
   - Create project management UI
   - Implement file tree component
   - Add file editors

3. **Phase 3 Coming**
   - AI orchestrator setup
   - Tool system implementation
   - Real-time streaming

Refer to `PLAN/Implementation-Plan.md` for the complete roadmap.

## Getting Help

- Check the [README.md](./README.md) for project overview
- Review the [Implementation Plan](./PLAN/Implementation-Plan.md) for details
- Consult [Vercel AI SDK docs](./REFERENCES/vercel/) for AI features

## Development Tips

1. **Hot Reload**: Next.js supports hot reload. Changes to `src/` files will automatically refresh.

2. **Tauri Hot Reload**: Changes to `src-tauri/` require a restart of the dev server.

3. **Database Schema Changes**: After modifying schemas in `src/lib/db/schemas.ts`, you may need to drop and recreate tables.

4. **State Management**: Use Zustand stores in `src/store/` for global state.

5. **Component Library**: Use shadcn/ui components from `src/components/ui/` for consistent styling.

Happy coding! 🚀
