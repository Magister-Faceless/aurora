# Starting SurrealDB for Aurora

Aurora requires SurrealDB to be running locally. Follow these steps:

## Quick Start

### Option 1: Memory Mode (Data doesn't persist)
```bash
surreal start --log trace --user root --pass root memory
```

### Option 2: File Mode (Data persists)
```bash
surreal start --log trace --user root --pass root file://aurora.db
```

## Keep It Running

**Important**: Keep this terminal window open while using Aurora. The database must be running for the app to work.

## What You'll See

When SurrealDB starts successfully, you'll see:
```
2025-10-22T08:00:00.000000Z  INFO surrealdb::env: Running 1.x.x for windows on x86_64
2025-10-22T08:00:00.000000Z  INFO surrealdb::dbs: ✅ Started web server on 0.0.0.0:8000
```

## Then Start Aurora

After SurrealDB is running:

### Web Mode
```bash
npm run dev
```

### Desktop Mode
```bash
pnpm tauri:dev
```

## Troubleshooting

### "Port 8000 already in use"
Another SurrealDB instance is running. Find and stop it:
```bash
# Windows
netstat -ano | findstr :8000
taskkill /F /PID <process-id>
```

### "surreal: command not found"
Install SurrealDB:
```bash
# Windows (PowerShell)
iwr https://windows.surrealdb.com -useb | iex
```

### Database Connection Error in App
1. Make sure SurrealDB terminal is still running
2. Check it's on port 8000: `http://127.0.0.1:8000`
3. Click "Retry Connection" in the app

## Default Credentials

- **URL**: `http://127.0.0.1:8000/rpc`
- **Username**: `root`
- **Password**: `root`
- **Namespace**: `aurora`
- **Database**: `main`

These are configured in `src/lib/db/client.ts`
