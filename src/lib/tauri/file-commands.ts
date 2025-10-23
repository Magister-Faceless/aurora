import { invoke } from "@tauri-apps/api/core";

export interface FileInfo {
  name: string;
  path: string;
  is_dir: boolean;
  size: number;
  modified?: string;
}

/**
 * Read a file from the project directory
 */
export async function readProjectFile(
  projectPath: string,
  relativePath: string
): Promise<string> {
  return await invoke<string>("read_project_file", {
    projectPath,
    relativePath,
  });
}

/**
 * Write content to a file in the project directory
 */
export async function writeProjectFile(
  projectPath: string,
  relativePath: string,
  content: string
): Promise<void> {
  await invoke("write_project_file", {
    projectPath,
    relativePath,
    content,
  });
}

/**
 * Create a new file
 */
export async function createProjectFile(
  projectPath: string,
  relativePath: string,
  content: string
): Promise<void> {
  await invoke("create_project_file", {
    projectPath,
    relativePath,
    content,
  });
}

/**
 * Create a new directory
 */
export async function createProjectDirectory(
  projectPath: string,
  relativePath: string
): Promise<void> {
  await invoke("create_project_directory", {
    projectPath,
    relativePath,
  });
}

/**
 * Delete a file
 */
export async function deleteProjectFile(
  projectPath: string,
  relativePath: string
): Promise<void> {
  await invoke("delete_project_file", {
    projectPath,
    relativePath,
  });
}

/**
 * Delete a directory (recursively)
 */
export async function deleteProjectDirectory(
  projectPath: string,
  relativePath: string
): Promise<void> {
  await invoke("delete_project_directory", {
    projectPath,
    relativePath,
  });
}

/**
 * List files and directories in a path
 */
export async function listProjectFiles(
  projectPath: string,
  relativePath?: string
): Promise<FileInfo[]> {
  return await invoke<FileInfo[]>("list_project_files", {
    projectPath,
    relativePath: relativePath || null,
  });
}

/**
 * Rename or move a file/directory
 */
export async function renameProjectItem(
  projectPath: string,
  oldRelativePath: string,
  newRelativePath: string
): Promise<void> {
  await invoke("rename_project_item", {
    projectPath,
    oldRelativePath,
    newRelativePath,
  });
}

/**
 * Get file information
 */
export async function getFileInfo(
  projectPath: string,
  relativePath: string
): Promise<FileInfo> {
  return await invoke<FileInfo>("get_file_info", {
    projectPath,
    relativePath,
  });
}
