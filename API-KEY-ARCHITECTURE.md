# API Key Architecture - Critical Design Decision

## The Question

> "Should API keys be in environment variables (.env) or in the frontend Settings UI?"

## The Answer: **Settings UI (Frontend)** ✅

## Why?

Aurora is a **desktop application** that will be **distributed to end users**. This is fundamentally different from a web service or internal tool.

### Comparison

| Approach | Best For | Why? |
|----------|----------|------|
| **Environment Variables** | Developer tools, internal apps, web services | Developers can set up .env files on servers |
| **Settings UI** ⭐ | **Desktop apps for end users** | Users don't have access to .env files in installed apps |

### Real-World Examples

Apps that work like Aurora:
- **VS Code**: Extensions add API keys through Settings UI
- **Cursor IDE**: API keys in Settings
- **Windsurf IDE**: API keys in Settings
- **Postman**: API keys in app settings
- **Discord**: Bot tokens in app settings

Apps that use env variables:
- Server applications
- CI/CD pipelines
- Development tools (used by developers only)

## How It Works in Aurora

### User Experience Flow

```
1. User downloads Aurora installer (.exe/.dmg/.AppImage)
2. User installs Aurora on their computer
3. User launches Aurora
4. User creates a new project
5. User goes to: Settings → API Keys
6. User enters their OpenAI API key
7. User clicks "Save"
8. ✅ API key stored in local database
9. ✅ AI features now work!
```

### Technical Implementation

```typescript
// User opens Settings and enters key
const saveAPIKey = async (key: string) => {
  await updateProjectAPIKeys(currentProjectId, {
    openai: key
  });
  // Key is now in database: project.settings.api_keys.openai
};

// When making AI requests
const makeAIRequest = async () => {
  // Get key from database
  const apiKey = await getAPIKeyForProvider(projectId, "openai");
  
  if (!apiKey) {
    showError("Please add your OpenAI API key in Settings");
    return;
  }
  
  // Use key with Vercel AI SDK
  const model = openai("gpt-4o", { apiKey });
  const result = await generateText({ model, prompt: "..." });
};
```

### Storage Location

```
User's Computer:
└── Aurora App Data
    └── SurrealDB Database
        └── Projects
            └── Project ABC
                └── settings
                    └── api_keys
                        ├── openai: "sk-proj-abc123..."
                        ├── anthropic: "sk-ant-xyz789..."
                        ├── perplexity: "pplx-..."
                        └── openrouter: "sk-or-..."
```

## What About .env Files?

`.env.local` is **ONLY for developers** working on Aurora itself:

```env
# Developer's local database (not distributed)
SURREALDB_URL=http://127.0.0.1:8000/rpc

# Optional: Developer's test keys (not distributed)
DEV_OPENAI_API_KEY=sk-dev-key-here
```

**These files are:**
- ✅ In `.gitignore` (never committed)
- ✅ Only on developer's machine
- ✅ Never distributed with the app
- ✅ Only for local development/testing

## Benefits of This Architecture

### For Users
- ✅ **Easy Setup**: Just enter key in UI, no files to edit
- ✅ **Secure**: Keys stored locally, never sent anywhere except AI providers
- ✅ **Flexible**: Can change keys anytime in Settings
- ✅ **Private**: Each user has their own keys
- ✅ **No Sharing Issues**: Project files can be shared without exposing keys

### For Distribution
- ✅ **Clean Installer**: No keys hardcoded
- ✅ **No Security Risks**: Can't accidentally leak keys in builds
- ✅ **Compliance Ready**: Users control their own credentials
- ✅ **Multi-User**: Each installation has independent keys

### For Development
- ✅ **Professional**: Matches industry-standard desktop apps
- ✅ **Maintainable**: Clear separation of concerns
- ✅ **Testable**: Developers can use test keys locally
- ✅ **Future-Proof**: Easy to add more providers

## Implementation Timeline

### ✅ Phase 1 (Now - Complete)
- Database schema supports `api_keys` in project settings
- Helper functions for API key management (`src/lib/api-keys.ts`)
- Architecture documented

### 🔄 Phase 7 (Week 14 - As Planned)
- Build Settings UI page
- API key input forms
- Test connection buttons
- Key masking in display
- Save/update functionality

### ⏳ Phase 3-6 (Before Phase 7)
- Build core features that will USE the keys
- For now, can use `DEV_` keys for testing
- Settings UI will be ready when needed

## FAQ

**Q: Can't we just put keys in .env for now and change later?**
A: We could, but it's better to build it right from the start. The database schema already supports it, and the helpers are written. When we build the AI features in Phase 3, we'll use the `getAPIKeyForProvider()` function - it doesn't matter if keys come from dev .env or database yet. By Phase 7, we'll have the UI ready.

**Q: How do developers test AI features before Phase 7?**
A: Three options:
1. Manually add keys to database using SurrealDB CLI
2. Use `DEV_` prefixed keys in .env.local temporarily
3. Write a quick seed script to add test keys

**Q: What if a user loses their keys?**
A: Keys are in the database. Users can:
- View masked keys in Settings
- Re-enter keys if needed
- Export project without keys, import elsewhere

**Q: Can users have different keys per project?**
A: Yes! Keys are stored per-project in `project.settings.api_keys`. Each project can use different API keys if desired.

## Code Examples

### Settings UI (Phase 7)

```tsx
// src/app/settings/api-keys/page.tsx
export default function APIKeysSettings() {
  const { currentProject } = useProjectStore();
  const [keys, setKeys] = useState<APIKeys>({});
  
  useEffect(() => {
    // Load current keys
    getProjectAPIKeys(currentProject.id).then(setKeys);
  }, [currentProject]);
  
  const handleSave = async (provider: keyof APIKeys, key: string) => {
    await updateProjectAPIKeys(currentProject.id, {
      [provider]: key
    });
    toast({ title: "API key saved successfully" });
  };
  
  return (
    <div>
      <h2>API Keys</h2>
      
      {/* OpenAI */}
      <div>
        <Label>OpenAI API Key</Label>
        <Input 
          type="password"
          value={keys.openai || ''}
          placeholder="sk-proj-..."
          onChange={(e) => handleSave('openai', e.target.value)}
        />
        <Button onClick={() => testConnection('openai')}>
          Test Connection
        </Button>
      </div>
      
      {/* Repeat for other providers */}
    </div>
  );
}
```

### Using Keys in AI Code (Phase 3+)

```typescript
// src/lib/ai/orchestrator.ts
import { getAPIKeyForProvider } from "@/lib/api-keys";
import { openai } from "@ai-sdk/openai";

export async function createOrchestratorAgent(projectId: string) {
  // Get user's API key from database
  const apiKey = await getAPIKeyForProvider(projectId, "openai");
  
  if (!apiKey) {
    throw new Error(
      "OpenAI API key not configured. " +
      "Please add your API key in Settings → API Keys."
    );
  }
  
  // Use Vercel AI SDK with user's key
  const model = openai("gpt-4o", { apiKey });
  
  const agent = new Agent({
    model,
    tools: { /* ... */ },
    stopWhen: stepCountIs(20),
  });
  
  return agent;
}
```

## Conclusion

**No changes needed to what we've built!** ✅

The architecture is correct for a desktop app:
- Database schema supports API keys ✅
- Helper functions ready ✅  
- Documentation complete ✅
- Settings UI planned for Phase 7 ✅

We simply need to build the Settings UI when we reach Phase 7, and everything will work perfectly for a distributed desktop application.

**This is the right architecture from day one.** 🎯
