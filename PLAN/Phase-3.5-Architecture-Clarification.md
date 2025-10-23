# Phase 3.5: Architecture Clarification

## Subagents vs Tools - The Correct Approach

### ❌ WRONG: Subagents as Tools
```typescript
// This is NOT how we're building it
orchestrator.tools = [
  read_file,
  codeSubagent,  // ❌ Subagent is NOT a tool
]
```

### ✅ CORRECT: Subagents as Separate Agents with Tool Delegation

```typescript
// Orchestrator Agent
const orchestrator = {
  model: "claude-3.5-sonnet",
  systemPrompt: "You are the main orchestrator...",
  tools: [
    read_file,
    write_file,
    analyze_code,  // ✅ Tool that internally uses subagent
    plan_project,  // ✅ Tool that internally uses subagent
  ]
}

// Code Analysis Subagent (separate configuration)
const codeSubagent = {
  model: "gpt-4-turbo",
  systemPrompt: "You are a code analysis expert...",
  tools: [
    read_file,
    write_file,
    run_linter,
  ],
  enabled: true,  // Toggle on/off
}

// Planning Subagent (separate configuration)
const planningSubagent = {
  model: "claude-3-opus",
  systemPrompt: "You are a project planning expert...",
  tools: [
    read_context,
    write_plan,
  ],
  enabled: true,
}
```

### How It Works

1. **User asks**: "Analyze this code and suggest improvements"

2. **Orchestrator thinks**: "I need to use the analyze_code tool"

3. **Tool execution**:
   ```typescript
   analyze_code: tool({
     description: "Analyze code quality and suggest improvements",
     inputSchema: z.object({
       file_id: z.string(),
       analysis_type: z.enum(["quality", "security", "performance"]),
     }),
     execute: async ({ file_id, analysis_type }) => {
       // Get the code subagent configuration
       const codeSubagent = getSubagent("code_analysis");
       
       if (!codeSubagent.enabled) {
         return { error: "Code analysis subagent is disabled" };
       }
       
       // Delegate to subagent
       const result = await streamText({
         model: createOpenRouterProvider(codeSubagent.api_key, codeSubagent.model),
         system: codeSubagent.systemPrompt,
         tools: getToolsForAgent(codeSubagent.selected_tools),
         messages: [
           {
             role: "user",
             content: `Analyze this code: ${fileContent}`,
           },
         ],
       });
       
       return result;
     },
   })
   ```

4. **Subagent processes** using its own model and tools

5. **Result returns** to orchestrator

6. **Orchestrator** continues with the analysis result

## Configuration Structure

### Orchestrator Configuration
```typescript
{
  id: "agent_main",
  type: "orchestrator",
  name: "Main Orchestrator",
  model: "anthropic/claude-3.5-sonnet",
  settings: {
    temperature: 0.7,
    max_tokens: 4000,
    system_prompt: "You are Aurora...",
  },
  selected_tools: [
    "read_file",
    "write_file",
    "analyze_code",      // Delegates to code subagent
    "plan_project",      // Delegates to planning subagent
    "search_web",
  ],
  enabled: true,
}
```

### Subagent Configuration (Same Structure!)
```typescript
{
  id: "agent_code_analysis",
  type: "subagent",
  name: "Code Analysis Expert",
  model: "openai/gpt-4-turbo",
  settings: {
    temperature: 0.3,  // Lower for more precise code analysis
    max_tokens: 2000,
    system_prompt: "You are an expert code analyzer...",
  },
  selected_tools: [
    "read_file",
    "write_file",
    "run_linter",
    "check_types",
  ],
  enabled: true,  // ✅ Can be toggled off to save context
}
```

## UI Flow

### Subagents Management Page (`/settings/subagents`)

```
┌─────────────────────────────────────────┐
│  Subagents                              │
│  ─────────────────────────────────────  │
│                                         │
│  [+ Create New Subagent]                │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 🤖 Code Analysis Expert    [ON] │   │
│  │ Model: gpt-4-turbo              │   │
│  │ Tools: 4 selected               │   │
│  │ [Edit] [Delete]                 │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ 📋 Planning Expert        [OFF] │   │
│  │ Model: claude-3-opus            │   │
│  │ Tools: 3 selected               │   │
│  │ [Edit] [Delete]                 │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

### Individual Subagent Config (`/settings/subagents/[id]`)

**Same UI as orchestrator agent:**
- Model selection dropdown
- Temperature slider
- Max tokens input
- System prompt editor
- Tool selection checkboxes
- Enable/Disable toggle
- Save/Cancel buttons

## Benefits of This Architecture

1. ✅ **Context Window Optimization**: Disable unused subagents
2. ✅ **Specialized Expertise**: Each subagent has focused system prompt
3. ✅ **Model Flexibility**: Use different models for different tasks
4. ✅ **Tool Isolation**: Each subagent only has relevant tools
5. ✅ **Cost Control**: Use cheaper models for simpler subagents
6. ✅ **Scalability**: Add new subagents without changing orchestrator

## Implementation Plan

### Phase 3.5 Steps (Updated)

1. ✅ API Keys Management
2. ✅ Agent Configuration (Orchestrator)
3. ⏳ **Subagents Management** (Next)
   - List page with create/edit/delete
   - Individual subagent config (reuse agent config UI)
   - Enable/disable toggle
4. ⏳ Tools Registry
5. ⏳ Tool Selection UI (for both orchestrator and subagents)
6. ⏳ Custom Tools Creation
7. ⏳ Dynamic Tool Registry with Subagent Delegation
8. ⏳ Integration & Testing

## Tool Delegation Pattern

```typescript
// Example: analyze_code tool that uses Code Subagent
export const analyzeCodeTool = tool({
  description: "Analyze code quality, security, and performance",
  inputSchema: z.object({
    file_id: z.string(),
    analysis_type: z.enum(["quality", "security", "performance", "all"]),
  }),
  execute: async ({ file_id, analysis_type }) => {
    // 1. Get subagent configuration
    const subagent = await getSubagentByName("code_analysis");
    
    if (!subagent || !subagent.enabled) {
      return {
        error: "Code analysis subagent is not available",
        suggestion: "Enable the Code Analysis subagent in settings",
      };
    }
    
    // 2. Get file content
    const file = await getFile(file_id);
    
    // 3. Create subagent instance
    const model = createOpenRouterProvider(
      subagent.api_key,
      subagent.model
    );
    
    // 4. Get subagent's tools
    const tools = getToolsForAgent(subagent.selected_tools);
    
    // 5. Execute subagent
    const result = await generateText({
      model,
      system: subagent.settings.system_prompt,
      temperature: subagent.settings.temperature,
      maxTokens: subagent.settings.max_tokens,
      tools,
      messages: [
        {
          role: "user",
          content: `Analyze this ${file.type} file for ${analysis_type}:\n\n${file.content}`,
        },
      ],
    });
    
    return {
      analysis: result.text,
      subagent_used: subagent.name,
      model_used: subagent.model,
    };
  },
});
```

## Summary

- ✅ Subagents are **separate AI agents**, not tools
- ✅ Tools can **delegate to subagents** internally
- ✅ Each subagent has **full configuration** (model, prompt, tools, settings)
- ✅ Subagents can be **toggled on/off** to save context
- ✅ UI allows **creating, editing, deleting** subagents
- ✅ Same configuration UI for orchestrator and subagents
- ✅ This is the **correct Vercel AI SDK pattern**
