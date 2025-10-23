import { Project, ProjectSchema } from "../schemas";
import { generateId } from "@/lib/utils";
import { BrowserProjectService } from "../browser-storage";

// Check if we're in a browser environment
const isBrowser = typeof window !== 'undefined' && !('__TAURI__' in window);

export class ProjectService {
  // Use browser storage in web mode, SQLite in Tauri
  private static async getDb() {
    if (isBrowser) {
      return null; // Use BrowserProjectService instead
    }
    const { getDatabase } = await import("../sqlite-client");
    return getDatabase();
  }
  
  static async getAll(): Promise<Project[]> {
    if (isBrowser) {
      return BrowserProjectService.getAll();
    }
    
    const db = await this.getDb();
    if (!db) return [];
    
    const rows = db.prepare('SELECT * FROM projects ORDER BY updated_at DESC').all();
    
    return rows.map((row: any) => ({
      ...row,
      settings: row.settings ? JSON.parse(row.settings) : undefined,
    }));
  }

  static async getById(id: string): Promise<Project | null> {
    if (isBrowser) {
      return BrowserProjectService.getById(id);
    }
    
    const db = await this.getDb();
    if (!db) return null;
    
    const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(id) as any;
    
    if (!row) return null;
    
    return {
      ...row,
      settings: row.settings ? JSON.parse(row.settings) : undefined,
    };
  }

  static async create(data: { name: string; description?: string }): Promise<Project> {
    if (isBrowser) {
      return BrowserProjectService.create(data);
    }
    
    const db = await this.getDb();
    if (!db) throw new Error("Database not available");
    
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

    // Validate with Zod
    const validated = ProjectSchema.parse(project);

    db.prepare(`
      INSERT INTO projects (id, name, description, created_at, updated_at, settings)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      validated.id,
      validated.name,
      validated.description || null,
      validated.created_at,
      validated.updated_at,
      JSON.stringify(validated.settings)
    );

    return validated;
  }

  static async update(id: string, data: Partial<Project>): Promise<Project> {
    if (isBrowser) {
      return BrowserProjectService.update(id, data);
    }
    
    const db = await this.getDb();
    if (!db) throw new Error("Database not available");
    
    const existing = await this.getById(id);
    
    if (!existing) {
      throw new Error(`Project ${id} not found`);
    }

    const updated: Project = {
      ...existing,
      ...data,
      id: existing.id, // Prevent ID change
      updated_at: new Date().toISOString(),
    };

    // Validate with Zod
    const validated = ProjectSchema.parse(updated);

    db.prepare(`
      UPDATE projects
      SET name = ?, description = ?, updated_at = ?, settings = ?
      WHERE id = ?
    `).run(
      validated.name,
      validated.description || null,
      validated.updated_at,
      JSON.stringify(validated.settings),
      validated.id
    );

    return validated;
  }

  static async delete(id: string): Promise<void> {
    if (isBrowser) {
      return BrowserProjectService.delete(id);
    }
    
    const db = await this.getDb();
    if (!db) throw new Error("Database not available");
    
    const result = db.prepare('DELETE FROM projects WHERE id = ?').run(id);
    
    if (result.changes === 0) {
      throw new Error(`Project ${id} not found`);
    }
  }
}
