# Aurora - Agentic AI Project Manager

Aurora is an intelligent AI-powered project manager that helps you plan, research, document, and implement any type of project using advanced agentic AI technology.

## Features

- **Multi-Project Support**: Create and manage multiple projects with isolated contexts
- **AI Orchestrator**: Intelligent orchestrator agent with specialized subagents
- **Real-time Streaming**: Watch AI responses and tool executions stream in real-time
- **File Management**: Built-in file and folder management with code/markdown editors
- **Task Planning**: Hierarchical task planning with progress tracking
- **Context Management**: Smart AI context management using `.agent` directories
- **Tool System**: 60+ specialized tools for various operations
- **Database Integration**: SurrealDB for fast, reliable data storage
- **Desktop App**: Native desktop experience powered by Tauri

## Tech Stack

### Frontend
- **Next.js 15** with App Router
- **React 18** for UI
- **TailwindCSS** + **shadcn/ui** for styling
- **Monaco Editor** for code editing
- **Lucide React** for icons

### Backend
- **Tauri 2.0** for desktop wrapper
- **SurrealDB** for database
- **Vercel AI SDK** for AI orchestration

### AI/ML
- **Vercel AI SDK** (core + react + rsc)
- **OpenAI** and **Anthropic** model support
- **Streaming responses** with tool calling

## Getting Started

### Prerequisites

- **Node.js** 18+ and **npm/pnpm**
- **Rust** (for Tauri)
- **SurrealDB** installed locally

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   # or
   pnpm install
   ```

2. **Start SurrealDB**:
   ```bash
   surreal start --log trace --user root --pass root memory
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Run as desktop app**:
   ```bash
   npm run tauri:dev
   ```

### Environment Variables (Development Only)

For **local development**, create a `.env.local` file:

```env
# SurrealDB Connection (for development)
SURREALDB_URL=http://127.0.0.1:8000/rpc
SURREALDB_NAMESPACE=aurora
SURREALDB_DATABASE=main
SURREALDB_USERNAME=root
SURREALDB_PASSWORD=root
```

**Important**: API keys for AI services (OpenAI, Anthropic, etc.) are **NOT** set here. Users will provide their own keys through the **Settings UI** in the application. This is because Aurora is a desktop app that will be distributed to users - each user provides their own API keys.

## Project Structure

```
Aurora/
├── src/
│   ├── app/                 # Next.js app directory
│   │   ├── api/            # API routes
│   │   ├── layout.tsx      # Root layout
│   │   └── page.tsx        # Home page
│   ├── components/         # React components
│   │   ├── ui/            # shadcn/ui components
│   │   ├── chat/          # Chat interface
│   │   ├── editor/        # File editors
│   │   └── ...
│   ├── lib/               # Utilities and libraries
│   │   ├── db/           # Database layer
│   │   ├── ai/           # AI orchestration
│   │   └── utils.ts      # Utility functions
│   └── store/            # Zustand state management
├── src-tauri/            # Tauri desktop app
│   ├── src/
│   │   └── main.rs       # Rust entry point
│   └── tauri.conf.json   # Tauri configuration
├── PLAN/                 # Project planning docs
└── REFERENCES/          # Reference documentation
```

## Development Roadmap

See [Implementation-Plan.md](./PLAN/Implementation-Plan.md) for detailed development roadmap.

### Current Phase: Phase 1 - Foundation Setup ✅

- [x] Next.js project initialization
- [x] Database schema design
- [x] Tauri wrapper setup
- [ ] Initial UI components
- [ ] State management setup

### Next: Phase 2 - Core UI & Navigation

## Building for Production

```bash
# Build web app
npm run build

# Build desktop app
npm run tauri:build
```

## Contributing

This is a personal project currently in active development. Contributions, issues, and feature requests are welcome!

## License

MIT License - see LICENSE file for details

## Acknowledgments

- Built with [Vercel AI SDK](https://sdk.vercel.ai/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Desktop powered by [Tauri](https://tauri.app/)
- Database by [SurrealDB](https://surrealdb.com/)
