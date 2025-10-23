# Aurora
## Agentic AI Project Manager

The initial version of Aurora focuses on local files and folder management. AI context also purely uses local files and folders as context, such as using a .agent directory to store AI context on the whole project, including using json files for structured data where required. 

Later versions of Aurora may consider adding databases for context management and even for files and folder storage.

## Description
Aurora is an agentic AI project manager that assists user to plan, research, document, index, keeps context and implement any type of project. Aurora is a 'Project Manager', it manages the full life cycle of projects. 

The concept is similar to claude code, windsurf ide, cursor ide, notebooklm: an agentic AI assistant with an orchestrator agent that converses with user, and which has access to and uses multiple subagents to delegate tasks, and also multiple tool use to perform functions. With the use of tools and subagents, the whole system is able to plan and perform complex tasks that require multiple steps, multiple tools use and multiple subagents use, hundreds or even thousands of steps. The system is able to achieve this by using: 
1. Planning tool. This is a central requirement for allowing agents to perform complex multi-step tasks. They have access to a planning tool that allows them to create, update, iterate and review plans. This allows AI agents to keep track of what they have done and what they need to do next. 
2. File and folder management tools. This is a central requirement for allowing agents to perform complex multi-step tasks. They have access to a file and folder management tool that allows them to manage document lifecycle. These tools allow agents to create, name, update, delete, move, copy, rename, duplicate, list, search, find, sort, filter, grep, glob files and folders. This allows agents to create notes, where they can offload content from their tasks, because a complex multi-step task would exceed an Ai models context window. They can then selectively find required context using the tools they have if a step requires it, so they do not have to keep everything in a single context window. 
3. Subagents. These are specialised AI agents that perform specific tasks. The orchestrator agent can delegate tasks to subagents so that the orchestrator agent can focus on high level tasks and not have its context window overloaded. 
4. Tools. Tools is a central capability that orchestrator agent and subagents must have access to and be able to use to allow them to perform various tasks. 

Aurora is similar to agentic coding apps like claude code, cursor ide, windsurf ide however, instead of coding, the app can manage ANY type of project, with the ability to manage a wide range of projects such as research projects, business management projects, professional projects, writing projects that require comprehensive understanding of the whole project documents and access to internet and database searches. 

## UI
The Aurora UI uses windsurf ide, cursor ide, claude code, notebooklm UI as reference with a focus on AI interaction and folders and files management and editing. However, to make it stand out and be appealing to a general audience, not just to coders and engineers, the UI must be modern and user-friendly, smooth and responsive with elegant and modern design. 

## Orchestrator Agent, Subagents, Tool, Streaming
Use vercel ai sdk to create the orchestrator agent and subagents, and wrap subagents as tools which the orchestrator agent can call on like tools (this is supported by vercel ai sdk).

Tools must also conform to vercel AI sdk guidelines. 

Protocol for streaming AI responses and tools use in REAL TIME and for creating objects and UI elements to make the streaming experience smooth and seamless and responsive with modern UI and UX must also use vercel ai sdk.  

Coding Orchestrator Agent, Subagents, Tool, Streaming MUST always refer to relevant documents on vercel ai sdk in: C:\Users\netfl\OneDrive\Desktop\Aurora\REFERENCES\vercel

## Tools list
These are some of the critical tools that MUST be created for the app to function:

### File Management Tools
- **Read File**: Read contents of files in the project
- **Write File**: Update existing files in the project
- **Create File**: Create new files in the project
- **Create Folder**: Create new folders/directories
- **List Files**: List files and folders in directories
- **Delete File**: Delete files (requires confirmation)
- **Delete Folder**: Delete folders recursively (requires confirmation)
- **Rename File/Folder**: Rename files or folders (requires confirmation)
- **Move File/Folder**: Move files or folders to different directories (requires confirmation)
- **Search Files**: Search for files by name pattern
- **Search Content**: Search text within file contents (grep)
- **Find and Replace**: Find and replace text within files
- **Get File Info**: Get information about a file (size, dates, etc.)
- **Read Folder**: Read the contents of a folder (files and subfolders)

### Context Management Tools
- **Write Context Note**: Save important information to agent working memory
- **Read Context Note**: Read previously saved context notes
- **List Context Notes**: See available context notes
- **Log Progress**: Track progress and achievements

### Perplexity Tools (require API key)
- **Web Search**: Search the web for current information
- **Recent News Search**: Search for latest news and current events
- **Academic Search**: Search academic and research sources
- **Deep Research**: Comprehensive deep research on complex topics

### Multimodal Tools (OpenRouter-powered)
- **Analyze Image**: Analyze images using vision AI (requires OpenRouter API key)
- **Read PDF**: Extract and analyze PDF documents with OCR support (requires OpenRouter API key)
- **Process Audio**: Transcribe and analyze audio files (requires OpenRouter API key)

### Database Tools
- **Connect to Local Database**: Connect to a local SQLite database file for querying
- **Query Database**: Execute SQL queries on connected databases
- **Get Database Schema**: Inspect database structure (tables, columns, types)
- **Close Database Connection**: Close active database connection to free resources
- **List Database Connections**: Show all active database connections

### Task Planning Tools
- **Create Task Plan**: Create hierarchical task plan for complex multi-step work
- **Update Task Progress**: Update progress on task steps and phases
- **Get Task Context**: Get current task context with compression
- **Add Task Step**: Dynamically add steps to current phase
- **Get Task Summary**: Get quick progress summary for a task
- **List Active Tasks**: List all active tasks in the project

Each tool is categorized and has a default enabled/disabled state. Some tools require additional API keys or user confirmation before they can be used.