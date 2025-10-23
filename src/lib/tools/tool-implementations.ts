import { tool } from "ai";
import { z } from "zod";
import { dbService } from "../db/db-service";
import {
  readProjectFile,
  writeProjectFile,
  createProjectFile,
  createProjectDirectory,
  listProjectFiles,
  renameProjectItem,
  getFileInfo,
} from "../tauri/file-commands";

/**
 * Create executable tools with real implementations
 * These tools need a project context to work
 */

export function createFileTools(projectId: string, projectRootPath: string) {
  return {
    read_file: tool({
      description: "Read the contents of a file in the project",
      parameters: z.object({
        file_path: z.string().describe("The relative path to the file to read"),
      }),
      execute: async ({ file_path }) => {
        try {
          const content = await readProjectFile(projectRootPath, file_path);
          
          // Log the operation
          await dbService.logToolExecution({
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            project_id: projectId,
            tool_name: "read_file",
            inputs: { file_path },
            outputs: { success: true, size: content.length },
            duration_ms: 0,
            status: "success",
          });

          return {
            success: true,
            file_path,
            content,
            size: content.length,
          };
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          
          await dbService.logToolExecution({
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            project_id: projectId,
            tool_name: "read_file",
            inputs: { file_path },
            outputs: { success: false },
            duration_ms: 0,
            status: "error",
            error_message: errorMessage,
          });

          return {
            success: false,
            error: errorMessage,
          };
        }
      },
    }),

    write_file: tool({
      description: "Write or update the contents of a file",
      parameters: z.object({
        file_path: z.string().describe("The relative path to the file to write"),
        content: z.string().describe("The new content for the file"),
      }),
      execute: async ({ file_path, content }) => {
        try {
          await writeProjectFile(projectRootPath, file_path, content);
          
          await dbService.logToolExecution({
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            project_id: projectId,
            tool_name: "write_file",
            inputs: { file_path, content_size: content.length },
            outputs: { success: true },
            duration_ms: 0,
            status: "success",
          });

          return {
            success: true,
            file_path,
            message: "File written successfully",
          };
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          
          await dbService.logToolExecution({
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            project_id: projectId,
            tool_name: "write_file",
            inputs: { file_path },
            outputs: { success: false },
            duration_ms: 0,
            status: "error",
            error_message: errorMessage,
          });

          return {
            success: false,
            error: errorMessage,
          };
        }
      },
    }),

    create_file: tool({
      description: "Create a new file in the project",
      parameters: z.object({
        file_path: z.string().describe("The relative path where the file should be created"),
        content: z.string().describe("The initial content of the file"),
      }),
      execute: async ({ file_path, content }) => {
        try {
          await createProjectFile(projectRootPath, file_path, content);
          
          await dbService.logToolExecution({
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            project_id: projectId,
            tool_name: "create_file",
            inputs: { file_path, content_size: content.length },
            outputs: { success: true },
            duration_ms: 0,
            status: "success",
          });

          return {
            success: true,
            file_path,
            message: "File created successfully",
          };
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          
          await dbService.logToolExecution({
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            project_id: projectId,
            tool_name: "create_file",
            inputs: { file_path },
            outputs: { success: false },
            duration_ms: 0,
            status: "error",
            error_message: errorMessage,
          });

          return {
            success: false,
            error: errorMessage,
          };
        }
      },
    }),

    create_folder: tool({
      description: "Create a new folder/directory in the project",
      parameters: z.object({
        folder_path: z.string().describe("The relative path where the folder should be created"),
      }),
      execute: async ({ folder_path }) => {
        try {
          await createProjectDirectory(projectRootPath, folder_path);
          
          await dbService.logToolExecution({
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            project_id: projectId,
            tool_name: "create_folder",
            inputs: { folder_path },
            outputs: { success: true },
            duration_ms: 0,
            status: "success",
          });

          return {
            success: true,
            folder_path,
            message: "Folder created successfully",
          };
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          
          await dbService.logToolExecution({
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            project_id: projectId,
            tool_name: "create_folder",
            inputs: { folder_path },
            outputs: { success: false },
            duration_ms: 0,
            status: "error",
            error_message: errorMessage,
          });

          return {
            success: false,
            error: errorMessage,
          };
        }
      },
    }),

    list_files: tool({
      description: "List all files and folders in a directory",
      parameters: z.object({
        path: z.string().optional().describe("The relative path to list (optional, defaults to root)"),
      }),
      execute: async ({ path }) => {
        try {
          const files = await listProjectFiles(projectRootPath, path);
          
          await dbService.logToolExecution({
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            project_id: projectId,
            tool_name: "list_files",
            inputs: { path: path || "/" },
            outputs: { success: true, count: files.length },
            duration_ms: 0,
            status: "success",
          });

          return {
            success: true,
            path: path || "/",
            files: files.map((f) => ({
              name: f.name,
              path: f.path,
              is_directory: f.is_dir,
              size: f.size,
            })),
            count: files.length,
          };
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          
          await dbService.logToolExecution({
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            project_id: projectId,
            tool_name: "list_files",
            inputs: { path: path || "/" },
            outputs: { success: false },
            duration_ms: 0,
            status: "error",
            error_message: errorMessage,
          });

          return {
            success: false,
            error: errorMessage,
          };
        }
      },
    }),

    get_file_info: tool({
      description: "Get metadata about a file or folder",
      parameters: z.object({
        file_path: z.string().describe("The relative path to the file or folder"),
      }),
      execute: async ({ file_path }) => {
        try {
          const info = await getFileInfo(projectRootPath, file_path);
          
          await dbService.logToolExecution({
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            project_id: projectId,
            tool_name: "get_file_info",
            inputs: { file_path },
            outputs: { success: true },
            duration_ms: 0,
            status: "success",
          });

          return {
            success: true,
            name: info.name,
            path: info.path,
            is_directory: info.is_dir,
            size: info.size,
            modified: info.modified,
          };
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          
          await dbService.logToolExecution({
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            project_id: projectId,
            tool_name: "get_file_info",
            inputs: { file_path },
            outputs: { success: false },
            duration_ms: 0,
            status: "error",
            error_message: errorMessage,
          });

          return {
            success: false,
            error: errorMessage,
          };
        }
      },
    }),
  };
}

export function createContextTools(projectId: string) {
  return {
    write_context_note: tool({
      description: "Save important information to working memory for later reference",
      parameters: z.object({
        title: z.string().describe("A descriptive title for the note"),
        content: z.string().describe("The content to remember"),
        tags: z.array(z.string()).optional().describe("Optional tags for categorization"),
      }),
      execute: async ({ title, content, tags }) => {
        try {
          const note = await dbService.createContextNote({
            id: `note_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            project_id: projectId,
            title,
            content,
            tags: tags || [],
          } as any);

          await dbService.logToolExecution({
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            project_id: projectId,
            tool_name: "write_context_note",
            inputs: { title, content_size: content.length },
            outputs: { success: true, note_id: note.id },
            duration_ms: 0,
            status: "success",
          });

          return {
            success: true,
            note_id: note.id,
            title,
            message: "Context note saved successfully",
          };
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          
          await dbService.logToolExecution({
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            project_id: projectId,
            tool_name: "write_context_note",
            inputs: { title },
            outputs: { success: false },
            duration_ms: 0,
            status: "error",
            error_message: errorMessage,
          });

          return {
            success: false,
            error: errorMessage,
          };
        }
      },
    }),

    read_context_notes: tool({
      description: "Read saved context notes",
      parameters: z.object({
        query: z.string().optional().describe("Optional search query to filter notes"),
      }),
      execute: async ({ query }) => {
        try {
          const notes = await dbService.getContextNotes(projectId);
          
          // Simple filtering if query provided
          let filteredNotes = notes;
          if (query) {
            const lowerQuery = query.toLowerCase();
            filteredNotes = notes.filter(
              (note: any) =>
                note.title.toLowerCase().includes(lowerQuery) ||
                note.content.toLowerCase().includes(lowerQuery) ||
                (note.tags && note.tags.some((tag: string) => tag.toLowerCase().includes(lowerQuery)))
            );
          }

          await dbService.logToolExecution({
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            project_id: projectId,
            tool_name: "read_context_notes",
            inputs: { query: query || "all" },
            outputs: { success: true, count: filteredNotes.length },
            duration_ms: 0,
            status: "success",
          });

          return {
            success: true,
            notes: filteredNotes.map((note: any) => ({
              id: note.id,
              title: note.title,
              content: note.content,
              tags: note.tags,
              created_at: note.created_at,
              updated_at: note.updated_at,
            })),
            count: filteredNotes.length,
          };
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          
          await dbService.logToolExecution({
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            project_id: projectId,
            tool_name: "read_context_notes",
            inputs: { query: query || "all" },
            outputs: { success: false },
            duration_ms: 0,
            status: "error",
            error_message: errorMessage,
          });

          return {
            success: false,
            error: errorMessage,
          };
        }
      },
    }),
  };
}

/**
 * Get all tools for a project
 */
export function getAllToolsForProject(projectId: string, projectRootPath: string) {
  const fileTools = createFileTools(projectId, projectRootPath);
  const contextTools = createContextTools(projectId);

  return {
    ...fileTools,
    ...contextTools,
  };
}
