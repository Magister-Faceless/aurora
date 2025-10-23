# Subagent Architecture Decision

## Analysis of Vercel AI SDK Documentation

After reviewing the official Vercel AI SDK documentation, here's what we found:

### ✅ Standard Approach: Subagents as Tools (RECOMMENDED)

From `workflow1.md` - **Orchestrator-Worker Pattern**:

```typescript
// Orchestrator: Plan the implementation
const { object: implementationPlan } = await generateObject({
  model: 'openai/o4-mini',
  system: 'You are a senior software architect planning feature implementations.',
  prompt: `Analyze this feature request and create an implementation plan: ${featureRequest}`,
});

// Workers: Execute the planned changes
const fileChanges = await Promise.all(
  implementationPlan.files.map(async file => {
    const { object: change } = await generateObject({
      model: 'openai/gpt-4o',
      system: workerSystemPrompt, // Each worker has specialized prompt
      prompt: `Implement the changes for ${file.filePath}...`,
    });
    return { file, implementation: change };
  })
);
```

**Key Points:**
- Orchestrator plans and coordinates
- Workers are **called as separate `generateText`/`generateObject` calls**
- Each worker has its own model, system prompt, and context
- Workers are NOT wrapped as tools in this example

### 🤔 Alternative Approach: Wrapping Subagents as Tools

While not explicitly shown in the docs, this is a **valid and common pattern**:

```typescript
const codeAnalysisTool = tool({
  description: "Analyze code using specialized code analysis subagent",
  inputSchema: z.object({
    file_id: z.string(),
    analysis_type: z.enum(["quality", "security", "performance"]),
  }),
  execute: async ({ file_id, analysis_type }) => {
    // Subagent call happens inside the tool
    const subagentResult = await generateText({
      model: createOpenRouterProvider(subagentConfig.model),
      system: subagentConfig.systemPrompt,
      tools: subagentConfig.tools,
      messages: [{ role: "user", content: `Analyze ${file_id}...` }],
    });
    
    return subagentResult.text;
  },
});
```

## Comparison: Both Approaches

### Approach 1: Subagents as Tools (Your Previous Approach)

**Pros:**
- ✅ Orchestrator has **full visibility** of subagent capabilities
- ✅ Orchestrator decides **when** to use each subagent
- ✅ Clean tool-calling interface
- ✅ Subagent is **abstracted** as a capability
- ✅ Works with `maxSteps` and automatic tool calling

**Cons:**
- ❌ Cannot directly chat with subagents (must go through orchestrator)
- ❌ Subagent context is isolated per tool call
- ❌ More complex to implement streaming from subagents

### Approach 2: Subagents as Separate Agents (What I Implemented)

**Pros:**
- ✅ Can **directly chat** with subagents
- ✅ Subagents maintain their own conversation history
- ✅ Easier to implement streaming
- ✅ More flexible for different use cases

**Cons:**
- ❌ Orchestrator doesn't automatically know about subagents
- ❌ Need manual coordination logic
- ❌ More complex state management

## RECOMMENDED SOLUTION: Hybrid Approach

**Use BOTH approaches together!**

### Architecture:

```typescript
// 1. Subagent Configuration (stored in DB)
{
  id: "code_analysis_subagent",
  name: "Code Analysis Expert",
  model: "gpt-4-turbo",
  systemPrompt: "You are a code analysis expert...",
  tools: ["read_file", "write_file"],
  enabled: true,
}

// 2. Subagent as Tool (for orchestrator)
const analyzeCodeTool = tool({
  description: "Analyze code using Code Analysis subagent",
  inputSchema: z.object({
    file_id: z.string(),
    analysis_type: z.enum(["quality", "security", "performance"]),
  }),
  execute: async ({ file_id, analysis_type }) => {
    // Get subagent config
    const subagent = await getSubagent("code_analysis_subagent");
    
    if (!subagent.enabled) {
      return { error: "Code analysis subagent is disabled" };
    }
    
    // Call subagent
    const result = await generateText({
      model: createOpenRouterProvider(subagent.model),
      system: subagent.systemPrompt,
      tools: getToolsForSubagent(subagent.tools),
      messages: [
        { role: "user", content: `Analyze file ${file_id} for ${analysis_type}` }
      ],
      maxSteps: 5,
    });
    
    return {
      analysis: result.text,
      subagent_used: subagent.name,
    };
  },
});

// 3. Direct Subagent Chat (separate endpoint)
// POST /api/chat/subagent/:subagentId
export async function POST(req: Request, { params }) {
  const { messages } = await req.json();
  const subagent = await getSubagent(params.subagentId);
  
  return streamText({
    model: createOpenRouterProvider(subagent.model),
    system: subagent.systemPrompt,
    tools: getToolsForSubagent(subagent.tools),
    messages,
    maxSteps: 10,
  }).toDataStreamResponse();
}
```

## How It Works: Step-by-Step

### Scenario: User asks "Analyze the authentication code"

**Step 1: User → Orchestrator**
```
User: "Analyze the authentication code for security issues"
```

**Step 2: Orchestrator Plans**
```typescript
Orchestrator thinks:
- I need to analyze code
- I have the "analyze_code" tool available
- I'll use it with analysis_type="security"

Orchestrator calls: analyze_code({ file_id: "auth.ts", analysis_type: "security" })
```

**Step 3: Tool Delegates to Subagent**
```typescript
// Inside analyze_code tool execution
const subagent = getSubagent("code_analysis_subagent");

// Subagent gets its own context
const subagentResult = await generateText({
  model: "gpt-4-turbo", // Subagent's model
  system: "You are a code security expert...", // Subagent's prompt
  tools: ["read_file", "write_file"], // Subagent's tools
  messages: [
    { role: "user", content: "Analyze auth.ts for security issues" }
  ],
  maxSteps: 5, // Subagent can use multiple steps
});
```

**Step 4: Subagent Works**
```typescript
// Subagent's internal loop (separate from orchestrator)
Step 1: Subagent calls read_file("auth.ts")
Step 2: Subagent analyzes the code
Step 3: Subagent generates security report
```

**Step 5: Result Returns to Orchestrator**
```typescript
// Tool returns to orchestrator
return {
  analysis: "Found 3 security issues: 1. SQL injection risk...",
  subagent_used: "Code Analysis Expert"
};
```

**Step 6: Orchestrator Responds to User**
```
Orchestrator: "I've analyzed the authentication code using the Code Analysis Expert. 
Here are the findings: [security report]"
```

## Context Management

### Orchestrator Context:
```typescript
[
  { role: "user", content: "Analyze the authentication code" },
  { role: "assistant", content: null, toolCalls: [{ name: "analyze_code", ... }] },
  { role: "tool", content: "Found 3 security issues..." },
  { role: "assistant", content: "I've analyzed the code..." }
]
```

### Subagent Context (Separate!):
```typescript
[
  { role: "user", content: "Analyze auth.ts for security issues" },
  { role: "assistant", content: null, toolCalls: [{ name: "read_file", ... }] },
  { role: "tool", content: "[file contents]" },
  { role: "assistant", content: "Found 3 security issues..." }
]
```

**Key Point:** Contexts are SEPARATE! Orchestrator doesn't see subagent's tool calls.

## Direct Subagent Chat

Users can also chat directly with subagents:

```typescript
// UI: User selects "Chat with Code Analysis Expert"
// POST /api/chat/subagent/code_analysis_subagent

const response = await fetch('/api/chat/subagent/code_analysis_subagent', {
  method: 'POST',
  body: JSON.stringify({
    messages: [
      { role: "user", content: "Explain the security issues in detail" }
    ]
  })
});

// Subagent responds directly, maintaining its own conversation history
```

## Implementation Plan

### What We Need to Build:

1. ✅ **Subagent Configuration** (Already done!)
   - Store subagent configs in DB
   - UI to create/edit subagents
   - Enable/disable toggle

2. ✅ **Tool Registry** (Already done!)
   - Built-in tools defined
   - Tool selection per agent

3. ⏳ **Subagent-as-Tool Wrapper** (NEW)
   - Create tool wrappers for each enabled subagent
   - Dynamic tool generation based on subagent config
   - Tool execution delegates to subagent

4. ⏳ **Direct Subagent Chat API** (NEW)
   - Separate endpoint for each subagent
   - Maintains subagent conversation history
   - Uses subagent's model and tools

5. ⏳ **UI for Direct Subagent Chat** (NEW)
   - Subagent selector in chat interface
   - Switch between orchestrator and subagents
   - Visual indicator of which agent you're talking to

## Benefits of Hybrid Approach

1. ✅ **Orchestrator can delegate** via tool calls
2. ✅ **Users can chat directly** with subagents
3. ✅ **Separate contexts** prevent pollution
4. ✅ **Context window optimization** (only relevant tools per agent)
5. ✅ **Flexible collaboration** (orchestrator coordinates, subagents specialize)
6. ✅ **Complies with Vercel AI SDK** patterns

## Conclusion

**DECISION: Implement Hybrid Approach**

- Subagents are configured in settings (what we built)
- Subagents are wrapped as tools for orchestrator (NEW)
- Subagents can be chatted with directly (NEW)
- Best of both worlds!

This matches the Vercel AI SDK's Orchestrator-Worker pattern while adding the flexibility of direct subagent interaction.
