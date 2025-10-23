# Aurora Implementation Plan
**Project**: Agentic AI Project Manager  
**Approach**: Next.js Web App with Tauri Desktop Wrapper  
**Database**: SurrealDB  
**AI Framework**: Vercel AI SDK  

---

## Phase 1: Foundation Setup (Week 1-2)

### 1.1 Project Initialization
- [ ] Initialize Next.js 15 project with TypeScript
- [ ] Setup Tauri 2.0 wrapper for desktop app
- [ ] Configure SurrealDB local instance
- [ ] Setup project structure following best practices

### 1.2 Core Dependencies
- [ ] Install Vercel AI SDK (`ai`, `@ai-sdk/react`)
- [ ] Install SurrealDB client (`surrealdb.js`)
- [ ] Install UI libraries (shadcn/ui, TailwindCSS, Lucide icons)
- [ ] Install code editor (Monaco Editor)
- [ ] Install markdown editor library
- [ ] Install Zod for schema validation

### 1.3 Database Schema Design
- [ ] Design schema for projects (id, name, created_at, updated_at)
- [ ] Design schema for files (id, project_id, name, type, content, path)
- [ ] Design schema for folders (id, project_id, name, path, parent_id)
- [ ] Design schema for chat_messages (id, project_id, role, content, timestamp)
- [ ] Design schema for ai_context (id, project_id, context_type, content)
- [ ] Design schema for tool_calls (id, project_id, tool_name, inputs, outputs, timestamp)
- [ ] Design schema for plans (id, project_id, plan_data, status)
- [ ] Create migration scripts

---

## Phase 2: Core UI & Navigation (Week 3-4)

### 2.1 Main Layout
- [ ] Create three-panel layout (sidebar, main content, right panel)
- [ ] Sidebar: Project list + file tree
- [ ] Main content: Chat interface + file editor
- [ ] Right panel: Task planner + context viewer

### 2.2 Project Management UI
- [ ] Create project list component
- [ ] Create project creation modal
- [ ] Create project settings page
- [ ] Implement project switching logic
- [ ] Add project deletion with confirmation

### 2.3 File Management UI
- [ ] Create file tree component with nested folders
- [ ] Implement file upload functionality
- [ ] Create file/folder creation forms
- [ ] Add rename/move/delete operations with confirmations
- [ ] Implement drag-and-drop for file organization
- [ ] Add file search functionality

### 2.4 File Editors
- [ ] Integrate Monaco Editor for code files (.js, .ts, .py, .html, .css, .json)
- [ ] Create markdown editor for .md files
- [ ] Create simple text editor for .txt files
- [ ] Implement auto-save functionality
- [ ] Add syntax highlighting and language detection
- [ ] Add file tabs for multiple open files

---

## Phase 3: AI Orchestration System (Week 5-7)

### 3.1 Orchestrator Agent Setup
- [ ] Create orchestrator agent using Vercel AI SDK Agent class
- [ ] Configure model provider (OpenAI/Anthropic)
- [ ] Implement streaming response with `streamText`
- [ ] Setup message history management
- [ ] Implement context window management
- [ ] Add error handling and recovery

### 3.2 Tool System Foundation
- [ ] Create tool registry pattern
- [ ] Implement tool wrapper using Vercel SDK `tool` helper
- [ ] Create base tool interface with execute methods
- [ ] Setup tool call logging to database
- [ ] Implement tool call result streaming
- [ ] Add tool execution progress indicators

### 3.3 File Management Tools (Priority 1)
- [ ] **read_file**: Read file contents from database
- [ ] **write_file**: Update existing file in database
- [ ] **create_file**: Create new file with type detection
- [ ] **create_folder**: Create new folder/directory
- [ ] **list_files**: List files and folders in directories
- [ ] **delete_file**: Delete file with confirmation
- [ ] **delete_folder**: Delete folder recursively with confirmation
- [ ] **rename_item**: Rename files or folders
- [ ] **move_item**: Move files/folders to different directories
- [ ] **search_files**: Search files by name pattern
- [ ] **search_content**: Grep search within file contents
- [ ] **get_file_info**: Get metadata about files

### 3.4 Context Management Tools (Priority 1)
- [ ] **write_context_note**: Save information to working memory
- [ ] **read_context_note**: Read saved context notes
- [ ] **list_context_notes**: List available context notes
- [ ] **update_context_note**: Update existing notes
- [ ] **delete_context_note**: Remove context notes

---

## Phase 4: Planning System (Week 8-9)

### 4.1 Planning Tool Implementation
- [ ] **create_task_plan**: Create hierarchical task plans
- [ ] **update_task_progress**: Update progress on steps/phases
- [ ] **get_task_context**: Get current task context with compression
- [ ] **add_task_step**: Dynamically add steps to current phase
- [ ] **get_task_summary**: Get quick progress summary
- [ ] **list_active_tasks**: List all active tasks in project

### 4.2 Planning UI Components
- [ ] Create task plan tree visualization
- [ ] Add task progress indicators
- [ ] Implement task plan editor
- [ ] Add phase/step completion toggles
- [ ] Create task timeline view
- [ ] Add task filtering and sorting

### 4.3 Plan Execution
- [ ] Integrate planning tools with orchestrator agent
- [ ] Implement multi-step execution with `stopWhen`
- [ ] Add progress streaming to UI
- [ ] Create plan replay/review functionality
- [ ] Add plan export/import features

---

## Phase 5: Real-time Streaming & UI (Week 10-11)

### 5.1 Chat Interface with Streaming
- [ ] Implement `useChat` hook from Vercel AI SDK
- [ ] Create message components (user, assistant, system)
- [ ] Add streaming text animation
- [ ] Implement tool call card components
- [ ] Add message editing and regeneration
- [ ] Create message actions (copy, delete, branch)

### 5.2 Tool Execution UI
- [ ] Create card-based tool execution display
- [ ] Add loading states for tool calls
- [ ] Implement progressive tool results display
- [ ] Show tool inputs/outputs in expandable cards
- [ ] Add tool execution timeline
- [ ] Create tool execution error states

### 5.3 Generative UI Components
- [ ] Setup `createStreamableUI` for server components
- [ ] Create dynamic UI components for common tools
- [ ] Implement file preview components
- [ ] Add code diff viewer for file changes
- [ ] Create visual file tree updates
- [ ] Add plan progress visualizations

---

## Phase 6: Subagent System (Week 12-13)

### 6.1 Subagent Architecture
- [ ] Design subagent wrapper pattern
- [ ] Create subagent base class using Agent SDK
- [ ] Implement subagent as tools using `tool` helper
- [ ] Setup subagent result streaming
- [ ] Add subagent context management
- [ ] Implement subagent error handling

### 6.2 Specialized Subagents
- [ ] **Research Subagent**: Web search and synthesis
- [ ] **Code Subagent**: Code analysis and generation
- [ ] **Documentation Subagent**: Documentation writing
- [ ] **Planning Subagent**: Task breakdown and planning
- [ ] **Analysis Subagent**: Data analysis and insights

### 6.3 Subagent Integration
- [ ] Wrap subagents as tools for orchestrator
- [ ] Implement subagent delegation logic
- [ ] Add subagent execution cards in UI
- [ ] Create subagent activity logs
- [ ] Add subagent configuration UI

---

## Phase 7: Settings & Configuration (Week 14)

### 7.1 Orchestrator Settings
- [ ] Model provider selection (OpenAI, Anthropic, etc.)
- [ ] Model selection dropdown
- [ ] Temperature and max_tokens sliders
- [ ] System prompt editor
- [ ] Context window management settings
- [ ] Stop sequences configuration

### 7.2 Tool Configuration
- [ ] Tool enable/disable toggles
- [ ] Tool-specific settings panels
- [ ] API key management for external tools
- [ ] Tool execution timeout settings
- [ ] Tool call logging preferences

### 7.3 Subagent Configuration
- [ ] Subagent enable/disable toggles
- [ ] Per-subagent model selection
- [ ] Subagent system prompt editors
- [ ] Subagent tool access permissions
- [ ] Subagent delegation rules

---

## Phase 8: External Tools Integration (Week 15-16)

### 8.1 Perplexity Integration
- [ ] Setup API key management
- [ ] **web_search**: General web search tool
- [ ] **recent_news_search**: News search tool
- [ ] **academic_search**: Academic research tool
- [ ] **deep_research**: Comprehensive research tool
- [ ] Add search result rendering components

### 8.2 Multimodal Tools (OpenRouter)
- [ ] Setup OpenRouter API integration
- [ ] **analyze_image**: Vision AI analysis tool
- [ ] **read_pdf**: PDF extraction and analysis
- [ ] **process_audio**: Audio transcription
- [ ] Add multimodal content viewers

### 8.3 Database Tools
- [ ] **connect_local_database**: SQLite connection
- [ ] **query_database**: SQL query execution
- [ ] **get_database_schema**: Schema inspection
- [ ] **close_database_connection**: Connection cleanup
- [ ] **list_database_connections**: Active connections list
- [ ] Add query result table components

---

## Phase 9: Advanced Features (Week 17-18)

### 9.1 Context Management
- [ ] Implement `.agent` directory structure
- [ ] Create automatic context saving
- [ ] Add context retrieval and search
- [ ] Implement context summarization
- [ ] Add context pruning for long sessions

### 9.2 Multi-step Orchestration
- [ ] Implement `prepareStep` callback for step control
- [ ] Add message modification for long loops
- [ ] Create step-by-step execution viewer
- [ ] Implement step branching and revision
- [ ] Add execution replay functionality

### 9.3 Collaboration Features
- [ ] Add project sharing capabilities
- [ ] Implement project export/import
- [ ] Create project templates
- [ ] Add version control for files
- [ ] Implement change history viewer

---

## Phase 10: Testing & Polish (Week 19-20)

### 10.1 Testing
- [ ] Unit tests for tools
- [ ] Integration tests for agent workflows
- [ ] UI component tests
- [ ] End-to-end tests for critical paths
- [ ] Performance testing and optimization
- [ ] Database query optimization

### 10.2 UI/UX Polish
- [ ] Add loading skeletons
- [ ] Implement smooth transitions
- [ ] Add keyboard shortcuts
- [ ] Create onboarding tour
- [ ] Add contextual help tooltips
- [ ] Optimize responsive design

### 10.3 Documentation
- [ ] User documentation
- [ ] Developer documentation
- [ ] Tool usage examples
- [ ] API reference
- [ ] Troubleshooting guide

---

## Technology Stack Summary

### Frontend
- **Framework**: Next.js 15 (App Router)
- **UI Library**: React 18
- **Styling**: TailwindCSS + shadcn/ui
- **Icons**: Lucide React
- **Code Editor**: Monaco Editor
- **Markdown Editor**: Custom with react-markdown
- **State Management**: React Context + Zustand (for complex state)

### Desktop Wrapper
- **Framework**: Tauri 2.0
- **Language**: Rust (backend), TypeScript (frontend)

### AI/ML
- **AI SDK**: Vercel AI SDK (core + react + rsc)
- **Model Providers**: OpenAI, Anthropic (via AI SDK)
- **Streaming**: AI SDK streaming APIs
- **Tool Calling**: AI SDK tool system

### Database
- **Primary DB**: SurrealDB (local instance)
- **Client**: surrealdb.js
- **Schema**: Strongly typed with TypeScript

### External Services
- **Search**: Perplexity API
- **Multimodal**: OpenRouter API
- **External DB**: SQLite (via user connection)

### Development Tools
- **Language**: TypeScript
- **Package Manager**: pnpm
- **Linting**: ESLint + Prettier
- **Schema Validation**: Zod
- **Testing**: Vitest + React Testing Library

---

## Critical Implementation Notes

### 1. Multi-step Tool Execution
Always use `stopWhen` with step limits to enable multi-step tool calls:
```typescript
const result = await streamText({
  model: openai('gpt-4o'),
  tools: myTools,
  stopWhen: stepCountIs(20),
  prompt: userMessage
});
```

### 2. Streaming Tool Results
Use generator functions for long-running tools:
```typescript
tool({
  execute: async *({ input }) => {
    yield { status: 'loading', text: 'Processing...' };
    const result = await doWork(input);
    yield { status: 'complete', result };
  }
})
```

### 3. Context Management
Use `prepareStep` to compress message history:
```typescript
prepareStep: async ({ messages, stepNumber }) => {
  if (messages.length > 20) {
    return { messages: messages.slice(-10) };
  }
  return {};
}
```

### 4. Subagent Pattern
Wrap subagents as tools:
```typescript
const researchSubagent = new Agent({ ... });
const researchTool = tool({
  execute: async ({ query }) => {
    return await researchSubagent.generate({ prompt: query });
  }
});
```

### 5. File Path Handling
Use Tauri's path API for cross-platform compatibility:
```typescript
// In Tauri command
use tauri::api::path::app_data_dir;
```

---

## Success Metrics

1. **Performance**
   - Chat response starts streaming within 500ms
   - File operations complete within 100ms
   - UI remains responsive during long operations

2. **Reliability**
   - Tool execution success rate > 95%
   - Zero data loss during file operations
   - Graceful error recovery in all scenarios

3. **User Experience**
   - Intuitive UI requiring no documentation for basic tasks
   - Smooth animations and transitions
   - Clear feedback for all operations

4. **Scalability**
   - Handle projects with 10,000+ files
   - Support chat histories with 1,000+ messages
   - Efficient context management for long sessions

---

## Deployment Strategy

### Development
- Run Next.js dev server + SurrealDB locally
- Hot reload for rapid iteration
- Local Tauri development mode

### Production
- Package Next.js app as static export
- Bundle SurrealDB with Tauri
- Sign and notarize desktop app
- Distribute via GitHub releases or dedicated website

---

## Timeline Summary
- **Total Duration**: 20 weeks (~5 months)
- **MVP Target**: Week 11 (Core features + basic UI)
- **Beta Target**: Week 16 (All core features + external tools)
- **Release Target**: Week 20 (Polished + tested)

---

**Next Steps**: Begin with Phase 1 - Foundation Setup
