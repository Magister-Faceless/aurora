import { create } from "zustand";
import { AgentConfig, CustomTool } from "@/lib/db/schemas";

interface AgentStore {
  // Agent configurations
  agents: AgentConfig[];
  currentAgent: AgentConfig | null;
  
  setAgents: (agents: AgentConfig[]) => void;
  setCurrentAgent: (agent: AgentConfig | null) => void;
  addAgent: (agent: AgentConfig) => void;
  updateAgent: (id: string, data: Partial<AgentConfig>) => void;
  removeAgent: (id: string) => void;
  
  // Database operations for agents
  loadAgents: (projectId: string) => Promise<void>;
  saveAgent: (agent: Omit<AgentConfig, "created_at" | "updated_at">) => Promise<void>;
  deleteAgent: (id: string) => Promise<void>;
  
  // Get orchestrator agent for current project
  getOrchestratorAgent: (projectId: string) => AgentConfig | undefined;
  
  // Get all subagents for current project
  getSubagents: (projectId: string) => AgentConfig[];
  
  // Custom tools
  customTools: CustomTool[];
  setCustomTools: (tools: CustomTool[]) => void;
  addCustomTool: (tool: CustomTool) => void;
  updateCustomTool: (id: string, data: Partial<CustomTool>) => void;
  removeCustomTool: (id: string) => void;
  
  // Database operations for custom tools
  loadCustomTools: (projectId: string) => Promise<void>;
  saveCustomTool: (tool: Omit<CustomTool, "created_at" | "updated_at">) => Promise<void>;
  deleteCustomTool: (id: string) => Promise<void>;
}

export const useAgentStore = create<AgentStore>((set, get) => ({
  agents: [],
  currentAgent: null,
  customTools: [],

  setAgents: (agents) => set({ agents }),

  setCurrentAgent: (agent) => set({ currentAgent: agent }),

  addAgent: (agent) =>
    set((state) => ({
      agents: [...state.agents, agent],
    })),

  updateAgent: (id, data) =>
    set((state) => ({
      agents: state.agents.map((agent) =>
        agent.id === id ? { ...agent, ...data } : agent
      ),
      currentAgent:
        state.currentAgent?.id === id
          ? { ...state.currentAgent, ...data }
          : state.currentAgent,
    })),

  removeAgent: (id) =>
    set((state) => ({
      agents: state.agents.filter((agent) => agent.id !== id),
      currentAgent: state.currentAgent?.id === id ? null : state.currentAgent,
    })),

  // Database operations for agents via API
  loadAgents: async (projectId) => {
    try {
      const response = await fetch(`/api/agents?projectId=${projectId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch agents");
      }
      const { agents } = await response.json();
      set({ agents });
    } catch (error) {
      console.error("Failed to load agents:", error);
      throw error;
    }
  },

  saveAgent: async (agent) => {
    try {
      const existingAgent = get().agents.find((a) => a.id === agent.id);
      
      if (existingAgent) {
        // Update existing agent
        const response = await fetch(`/api/agents?id=${agent.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(agent),
        });
        
        if (!response.ok) {
          throw new Error("Failed to update agent");
        }
        
        set((state) => ({
          agents: state.agents.map((a) => (a.id === agent.id ? { ...a, ...agent } : a)),
        }));
      } else {
        // Create new agent
        const response = await fetch("/api/agents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(agent),
        });
        
        if (!response.ok) {
          throw new Error("Failed to create agent");
        }
        
        const { agent: newAgent } = await response.json();
        set((state) => ({ agents: [...state.agents, newAgent] }));
      }
    } catch (error) {
      console.error("Failed to save agent:", error);
      throw error;
    }
  },

  deleteAgent: async (id) => {
    try {
      const response = await fetch(`/api/agents?id=${id}`, {
        method: "DELETE",
      });
      
      if (!response.ok) {
        throw new Error("Failed to delete agent");
      }
      
      set((state) => ({
        agents: state.agents.filter((a) => a.id !== id),
      }));
    } catch (error) {
      console.error("Failed to delete agent:", error);
      throw error;
    }
  },

  getOrchestratorAgent: (projectId) => {
    const agents = get().agents;
    return agents.find(
      (agent) => agent.project_id === projectId && agent.type === "orchestrator"
    );
  },

  getSubagents: (projectId) => {
    const agents = get().agents;
    return agents.filter(
      (agent) => agent.project_id === projectId && agent.type === "subagent"
    );
  },

  setCustomTools: (tools) => set({ customTools: tools }),

  addCustomTool: (tool) =>
    set((state) => ({
      customTools: [...state.customTools, tool],
    })),

  updateCustomTool: (id, data) =>
    set((state) => ({
      customTools: state.customTools.map((tool) =>
        tool.id === id ? { ...tool, ...data } : tool
      ),
    })),

  removeCustomTool: (id) =>
    set((state) => ({
      customTools: state.customTools.filter((tool) => tool.id !== id),
    })),

  // Database operations for custom tools via API
  loadCustomTools: async (projectId) => {
    try {
      const response = await fetch(`/api/custom-tools?projectId=${projectId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch custom tools");
      }
      const { tools } = await response.json();
      set({ customTools: tools });
    } catch (error) {
      console.error("Failed to load custom tools:", error);
      throw error;
    }
  },

  saveCustomTool: async (tool) => {
    try {
      const existingTool = get().customTools.find((t) => t.id === tool.id);
      
      if (existingTool) {
        // Update existing tool
        const response = await fetch(`/api/custom-tools?id=${tool.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(tool),
        });
        
        if (!response.ok) {
          throw new Error("Failed to update custom tool");
        }
        
        set((state) => ({
          customTools: state.customTools.map((t) => (t.id === tool.id ? { ...t, ...tool } : t)),
        }));
      } else {
        // Create new tool
        const response = await fetch("/api/custom-tools", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(tool),
        });
        
        if (!response.ok) {
          throw new Error("Failed to create custom tool");
        }
        
        const { tool: newTool } = await response.json();
        set((state) => ({ customTools: [...state.customTools, newTool] }));
      }
    } catch (error) {
      console.error("Failed to save custom tool:", error);
      throw error;
    }
  },

  deleteCustomTool: async (id) => {
    try {
      const response = await fetch(`/api/custom-tools?id=${id}`, {
        method: "DELETE",
      });
      
      if (!response.ok) {
        throw new Error("Failed to delete custom tool");
      }
      
      set((state) => ({
        customTools: state.customTools.filter((t) => t.id !== id),
      }));
    } catch (error) {
      console.error("Failed to delete custom tool:", error);
      throw error;
    }
  },
}));
