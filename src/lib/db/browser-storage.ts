/**
 * Browser-based storage for web mode
 * Uses localStorage to persist data
 */

import { Project } from "./schemas";
import { generateId } from "@/lib/utils";

const STORAGE_KEY = 'aurora_projects';

export class BrowserProjectService {
  static getAll(): Project[] {
    if (typeof window === 'undefined') return [];
    
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  static getById(id: string): Project | null {
    const projects = this.getAll();
    return projects.find(p => p.id === id) || null;
  }

  static create(data: { name: string; description?: string }): Project {
    const now = new Date().toISOString();
    
    const project: Project = {
      id: `project:${generateId()}`,
      name: data.name,
      description: data.description,
      created_at: now,
      updated_at: now,
      settings: {
        model_provider: "openai",
        model: "gpt-4o",
        temperature: 0.7,
      },
    };

    const projects = this.getAll();
    projects.push(project);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));

    return project;
  }

  static update(id: string, data: Partial<Project>): Project {
    const projects = this.getAll();
    const index = projects.findIndex(p => p.id === id);
    
    if (index === -1) {
      throw new Error(`Project ${id} not found`);
    }

    const updated: Project = {
      ...projects[index],
      ...data,
      id: projects[index].id, // Prevent ID change
      updated_at: new Date().toISOString(),
    };

    projects[index] = updated;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));

    return updated;
  }

  static delete(id: string): void {
    const projects = this.getAll();
    const filtered = projects.filter(p => p.id !== id);
    
    if (filtered.length === projects.length) {
      throw new Error(`Project ${id} not found`);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  }
}
