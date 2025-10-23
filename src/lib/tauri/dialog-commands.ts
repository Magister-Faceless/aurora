import { invoke } from "@tauri-apps/api/core";

/**
 * Open a folder picker dialog
 * Returns the selected folder path or null if cancelled
 */
export async function openFolderDialog(): Promise<string | null> {
  try {
    const result = await invoke<string | null>("open_folder_dialog");
    return result;
  } catch (error) {
    console.error("Failed to open folder dialog:", error);
    return null;
  }
}

/**
 * Open a file picker dialog
 * Returns the selected file path or null if cancelled
 */
export async function openFileDialog(title?: string): Promise<string | null> {
  try {
    const result = await invoke<string | null>("open_file_dialog", { title });
    return result;
  } catch (error) {
    console.error("Failed to open file dialog:", error);
    return null;
  }
}

/**
 * Open a save file dialog
 * Returns the selected save path or null if cancelled
 */
export async function saveFileDialog(
  title?: string,
  defaultName?: string
): Promise<string | null> {
  try {
    const result = await invoke<string | null>("save_file_dialog", {
      title,
      defaultName,
    });
    return result;
  } catch (error) {
    console.error("Failed to open save dialog:", error);
    return null;
  }
}
