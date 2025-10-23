# Phase 3.5: Settings & Configuration System

**Priority**: HIGH - Core functionality needed for testing AI features  
**Timeline**: Implement after Phase 3 foundation, before full Phase 7  
**Rationale**: Settings are essential for configuring agents, subagents, and tools

---

## Overview

This phase implements a comprehensive settings system that allows users to:
1. Configure the main orchestrator agent
2. Create and manage subagents
3. Select and configure tools for each agent
4. **Create custom dynamic tools at runtime**
5. Manage API keys and AI provider settings (OpenRouter)

---

## Key Findings from Vercel AI SDK Analysis

### ✅ Dynamic Tools ARE Possible!

From `@dynamic_tool.md`:
- Vercel AI SDK provides `dynamicTool()` function
- Tools can be created at runtime with unknown input/output types
- Perfect for user-defined tools loaded from database
- Can be mixed with static tools in the same tool registry

```typescript
import { dynamicTool } from 'ai';

const customTool = dynamicTool({
  description: 'User-defined custom function',
  inputSchema: z.object({}), // Can be dynamic
  execute: async (input) => {
    // Runtime logic based on user configuration
    return { result: 'Custom tool executed' };
  },
});
```

### Tool Selection Per Agent

From `@tool1.md`:
- Use `activeTools` property to limit tools per agent
- Conserves context window by only including selected tools
- Maintains type safety with static typing

```typescript
const result = await generateText({
  model: openai('gpt-4'),
  tools: myToolSet, // All available tools
  activeTools: ['tool1', 'tool3'], // Only these are available to this agent
});
```

---

## Architecture

### 1. Database Schema Extensions

Add new tables for configuration:

```typescript
// Agent Configuration
AgentConfigSchema = {
  id: string,
  project_id: string,
  name: string, // "Main Orchestrator" or subagent name
  type: 'orchestrator' | 'subagent',
  provider: 'openrouter',
  model: string, // e.g., "anthropic/claude-3.5-sonnet"
  settings: {
    temperature: number,
    max_tokens: number,
    top_p: number,
    system_prompt: string,
  },
  selected_tools: string[], // Array of tool IDs
  created_at: string,
  updated_at: string,
}

// Custom Tool Definition
CustomToolSchema = {
  id: string,
  project_id: string,
  name: string,
  description: string,
  input_schema: object, // Zod schema as JSON
  execution_code: string, // JavaScript code to execute
  created_at: string,
  updated_at: string,
}

// Built-in Tool Registry
ToolRegistrySchema = {
  id: string,
  name: string,
  description: string,
  category: 'file_management' | 'context' | 'search' | 'external',
  input_schema: object,
  is_builtin: boolean,
}
```

### 2. Settings Page Structure

```
/settings
├── /agent              - Main orchestrator configuration
├── /subagents          - List and manage subagents
│   └── /[id]          - Individual subagent config
├── /tools             - Built-in tools registry
├── /custom-tools      - User-created dynamic tools
│   ├── /new           - Create new custom tool
│   └── /[id]/edit     - Edit existing custom tool
└── /api-keys          - OpenRouter API key management
```

---

## Implementation Steps

### Step 1: OpenRouter Integration

**File**: `src/lib/openrouter/client.ts`

```typescript
export async function fetchOpenRouterModels(apiKey: string) {
  const response = await fetch('https://openrouter.ai/api/v1/models', {
    headers: {
      'Authorization': `Bearer ${apiKey}`,
    },
  });
  
  const data = await response.json();
  return data.data; // Array of available models
}

export function createOpenRouterProvider(apiKey: string, model: string) {
  return createOpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: apiKey,
    headers: {
      'HTTP-Referer': 'https://aurora-app.com',
      'X-Title': 'Aurora AI Project Manager',
    },
  })(model);
}
```

### Step 2: Settings Navigation

**File**: `src/app/settings/layout.tsx`

- Sidebar with navigation to different settings sections
- Breadcrumb navigation
- Save/Cancel buttons

### Step 3: Agent Configuration Page

**File**: `src/app/settings/agent/page.tsx`

Features:
- Model selector (fetched from OpenRouter)
- Temperature slider (0-2)
- Max tokens input
- System prompt editor
- Tool selection checkboxes
- Preview of selected configuration

### Step 4: Subagent Management

**File**: `src/app/settings/subagents/page.tsx`

Features:
- List of all subagents
- Create new subagent button
- Each subagent card shows:
  - Name and description
  - Selected model
  - Number of tools enabled
  - Edit/Delete buttons

**File**: `src/app/settings/subagents/[id]/page.tsx`

Same configuration as main agent:
- Model selection
- Settings (temperature, tokens, etc.)
- System prompt
- Tool selection (from available tools)

### Step 5: Tools Registry

**File**: `src/app/settings/tools/page.tsx`

Display all built-in tools:
- File Management Tools
  - read_file
  - write_file
  - create_file
  - list_files
  - search_files
- Context Management Tools
  - write_context_note
  - read_context_notes
- Search Tools (future)
- External Tools (future)

Each tool shows:
- Name and description
- Input parameters
- Usage count across agents

### Step 6: Custom Tools Creation

**File**: `src/app/settings/custom-tools/page.tsx`

List of user-created custom tools with:
- Create new tool button
- Tool cards showing name, description
- Edit/Delete buttons
- Usage indicator (which agents use this tool)

**File**: `src/app/settings/custom-tools/new/page.tsx`

Custom tool creation form:
1. **Basic Info**
   - Tool name (identifier)
   - Description (for AI to understand when to use it)

2. **Input Schema Builder**
   - Visual schema builder
   - Add parameters with types:
     - string, number, boolean, array, object
   - Add descriptions for each parameter
   - Mark required/optional

3. **Execution Logic**
   - Code editor (Monaco) for JavaScript
   - Template with input/output structure
   - Test runner to validate tool

Example template:
```javascript
async function execute(input) {
  // input contains the parameters defined in schema
  const { param1, param2 } = input;
  
  // Your custom logic here
  const result = await someOperation(param1, param2);
  
  // Return the result
  return {
    success: true,
    data: result,
  };
}
```

### Step 7: Dynamic Tool Registry System

**File**: `src/lib/tools/registry.ts`

```typescript
import { tool, dynamicTool } from 'ai';
import { z } from 'zod';

class ToolRegistry {
  private static instance: ToolRegistry;
  private tools: Map<string, any> = new Map();
  
  // Built-in tools
  registerBuiltinTools() {
    this.tools.set('read_file', tool({
      description: 'Read file contents',
      inputSchema: z.object({
        file_id: z.string(),
      }),
      execute: async ({ file_id }) => {
        // Implementation
      },
    }));
    // ... other built-in tools
  }
  
  // Register custom dynamic tool
  registerCustomTool(toolConfig: CustomTool) {
    const dynamicToolInstance = dynamicTool({
      description: toolConfig.description,
      inputSchema: this.buildSchemaFromJSON(toolConfig.input_schema),
      execute: async (input) => {
        // Execute user-defined code safely
        return await this.executeCustomToolCode(
          toolConfig.execution_code,
          input
        );
      },
    });
    
    this.tools.set(toolConfig.name, dynamicToolInstance);
  }
  
  // Get tools for specific agent
  getToolsForAgent(agentConfig: AgentConfig) {
    const selectedTools: Record<string, any> = {};
    
    for (const toolName of agentConfig.selected_tools) {
      const tool = this.tools.get(toolName);
      if (tool) {
        selectedTools[toolName] = tool;
      }
    }
    
    return selectedTools;
  }
  
  private buildSchemaFromJSON(schemaJSON: any) {
    // Convert JSON schema definition to Zod schema
    // This allows users to define schemas visually
    return z.object(schemaJSON);
  }
  
  private async executeCustomToolCode(code: string, input: any) {
    // Safely execute user-defined code
    // Could use VM or isolated execution environment
    const func = new Function('input', code);
    return await func(input);
  }
}
```

### Step 8: Update Chat API to Use Configuration

**File**: `src/app/api/chat/route.ts`

```typescript
export async function POST(req: Request) {
  const { messages, projectId } = await req.json();
  
  // Load agent configuration from database
  const agentConfig = await getAgentConfig(projectId);
  
  // Get OpenRouter model
  const model = createOpenRouterProvider(
    agentConfig.api_key,
    agentConfig.model
  );
  
  // Load tool registry
  const toolRegistry = ToolRegistry.getInstance();
  await toolRegistry.loadCustomTools(projectId);
  
  // Get only the tools selected for this agent
  const tools = toolRegistry.getToolsForAgent(agentConfig);
  
  const result = streamText({
    model,
    messages,
    system: agentConfig.settings.system_prompt,
    temperature: agentConfig.settings.temperature,
    maxTokens: agentConfig.settings.max_tokens,
    tools,
    maxSteps: 10,
  });
  
  return result.toDataStreamResponse();
}
```

---

## UI Components Needed

### 1. Model Selector Component
```typescript
<ModelSelector
  provider="openrouter"
  apiKey={apiKey}
  value={selectedModel}
  onChange={setSelectedModel}
  categories={['chat', 'code', 'reasoning']}
/>
```

### 2. Tool Selection Component
```typescript
<ToolSelector
  availableTools={allTools}
  selectedTools={agentConfig.selected_tools}
  onChange={handleToolSelection}
  showUsageStats={true}
/>
```

### 3. Schema Builder Component
```typescript
<SchemaBuilder
  schema={inputSchema}
  onChange={setInputSchema}
  allowedTypes={['string', 'number', 'boolean', 'array', 'object']}
/>
```

### 4. Code Editor with Testing
```typescript
<CustomToolEditor
  code={executionCode}
  onChange={setExecutionCode}
  inputSchema={inputSchema}
  onTest={handleTestTool}
/>
```

---

## Security Considerations

### Custom Tool Execution
1. **Sandboxing**: Execute custom tool code in isolated environment
2. **Validation**: Validate input against schema before execution
3. **Timeout**: Set execution timeout to prevent infinite loops
4. **Resource Limits**: Limit memory and CPU usage
5. **Permissions**: Restrict access to sensitive APIs

### API Key Storage
1. **Encryption**: Encrypt API keys in database
2. **Project-scoped**: Each project has its own API keys
3. **Never expose**: Never send API keys to client
4. **Validation**: Validate API keys before saving

---

## Testing Strategy

### 1. Unit Tests
- Tool registry add/remove/get operations
- Schema builder validation
- Custom tool execution

### 2. Integration Tests
- Agent configuration save/load
- Tool selection and filtering
- OpenRouter model fetching

### 3. E2E Tests
- Create custom tool flow
- Configure agent with custom tools
- Chat with agent using custom tools

---

## Migration Path

1. **Phase 3.5.1**: Settings page structure and navigation
2. **Phase 3.5.2**: OpenRouter integration and model selection
3. **Phase 3.5.3**: Agent configuration UI
4. **Phase 3.5.4**: Tool registry and selection
5. **Phase 3.5.5**: Custom tool creation UI
6. **Phase 3.5.6**: Dynamic tool execution system
7. **Phase 3.5.7**: Subagent management
8. **Phase 3.5.8**: Integration with chat API

---

## Success Criteria

- ✅ Users can configure main agent with OpenRouter models
- ✅ Users can create and manage subagents
- ✅ Users can select which tools are available to each agent
- ✅ Users can create custom tools with visual schema builder
- ✅ Custom tools execute correctly and safely
- ✅ Tool registry dynamically updates when custom tools are added
- ✅ Chat API uses configured agent settings and selected tools
- ✅ Context window is conserved by only loading selected tools

---

## Next Steps After This Phase

1. Implement remaining built-in tools (Phase 3 continuation)
2. Add subagent delegation logic
3. Implement tool execution progress indicators
4. Add tool usage analytics
5. Create tool marketplace (future)
