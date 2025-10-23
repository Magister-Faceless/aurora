import { create } from "zustand";
import { Project } from "@/lib/db/schemas";

interface ProjectStore {
  // Current project
  currentProject: Project | null;
  setCurrentProject: (projectId: string) => Promise<void>;

  // All projects
  projects: Project[];
  setProjects: (projects: Project[]) => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, data: Partial<Project>) => void;
  removeProject: (id: string) => void;

  // Database operations
  loadProjects: () => Promise<void>;
  createProject: (data: { name: string; rootPath: string; description?: string }) => Promise<Project>;
  deleteProject: (id: string) => Promise<void>;

  // Loading states
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  currentProject: null,
  projects: [],
  isLoading: false,

  setCurrentProject: async (projectId: string) => {
    try {
      const response = await fetch(`/api/projects/${projectId}`);
      if (response.ok) {
        const { project } = await response.json();
        set({ currentProject: project });
      }
    } catch (error) {
      console.error("Failed to set current project:", error);
    }
  },

  setProjects: (projects) => set({ projects }),

  addProject: (project) =>
    set((state) => ({
      projects: [...state.projects, project],
    })),

  updateProject: (id, data) =>
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === id ? { ...p, ...data } : p
      ),
      currentProject:
        state.currentProject?.id === id
          ? { ...state.currentProject, ...data }
          : state.currentProject,
    })),

  removeProject: (id) =>
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
      currentProject:
        state.currentProject?.id === id ? null : state.currentProject,
    })),

  // Database operations via API
  loadProjects: async () => {
    set({ isLoading: true });
    try {
      const response = await fetch("/api/projects");
      if (!response.ok) {
        throw new Error("Failed to fetch projects");
      }
      const { projects } = await response.json();
      set({ projects, isLoading: false });
    } catch (error) {
      console.error("Failed to load projects:", error);
      set({ isLoading: false });
      throw error;
    }
  },

  createProject: async (data) => {
    set({ isLoading: true });
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error("Failed to create project");
      }
      
      const { project } = await response.json();
      set((state) => ({
        projects: [...state.projects, project],
        isLoading: false,
      }));
      return project;
    } catch (error) {
      console.error("Failed to create project:", error);
      set({ isLoading: false });
      throw error;
    }
  },

  deleteProject: async (id) => {
    set({ isLoading: true });
    try {
      const response = await fetch(`/api/projects?id=${id}`, {
        method: "DELETE",
      });
      
      if (!response.ok) {
        throw new Error("Failed to delete project");
      }
      
      set((state) => ({
        projects: state.projects.filter((p) => p.id !== id),
        currentProject: state.currentProject?.id === id ? null : state.currentProject,
        isLoading: false,
      }));
    } catch (error) {
      console.error("Failed to delete project:", error);
      set({ isLoading: false });
      throw error;
    }
  },

  setIsLoading: (loading) => set({ isLoading: loading }),
}));
