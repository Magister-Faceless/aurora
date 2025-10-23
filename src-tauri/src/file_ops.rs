use std::fs;
use std::path::Path;
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct FileInfo {
    pub name: String,
    pub path: String,
    pub is_dir: bool,
    pub size: u64,
    pub modified: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct FileContent {
    pub path: String,
    pub content: String,
}

/// Read a file from the project directory
#[tauri::command]
pub async fn read_project_file(
    project_path: String,
    relative_path: String,
) -> Result<String, String> {
    let full_path = Path::new(&project_path).join(&relative_path);
    
    // Security: Ensure the path is within the project directory
    if !full_path.starts_with(&project_path) {
        return Err("Path traversal attempt detected".to_string());
    }

    fs::read_to_string(full_path)
        .map_err(|e| format!("Failed to read file: {}", e))
}

/// Write content to a file in the project directory
#[tauri::command]
pub async fn write_project_file(
    project_path: String,
    relative_path: String,
    content: String,
) -> Result<(), String> {
    let full_path = Path::new(&project_path).join(&relative_path);
    
    // Security: Ensure the path is within the project directory
    if !full_path.starts_with(&project_path) {
        return Err("Path traversal attempt detected".to_string());
    }

    // Create parent directories if they don't exist
    if let Some(parent) = full_path.parent() {
        fs::create_dir_all(parent)
            .map_err(|e| format!("Failed to create directories: {}", e))?;
    }

    fs::write(full_path, content)
        .map_err(|e| format!("Failed to write file: {}", e))
}

/// Create a new file
#[tauri::command]
pub async fn create_project_file(
    project_path: String,
    relative_path: String,
    content: String,
) -> Result<(), String> {
    let full_path = Path::new(&project_path).join(&relative_path);
    
    // Security check
    if !full_path.starts_with(&project_path) {
        return Err("Path traversal attempt detected".to_string());
    }

    // Check if file already exists
    if full_path.exists() {
        return Err("File already exists".to_string());
    }

    // Create parent directories
    if let Some(parent) = full_path.parent() {
        fs::create_dir_all(parent)
            .map_err(|e| format!("Failed to create directories: {}", e))?;
    }

    fs::write(full_path, content)
        .map_err(|e| format!("Failed to create file: {}", e))
}

/// Create a new directory
#[tauri::command]
pub async fn create_project_directory(
    project_path: String,
    relative_path: String,
) -> Result<(), String> {
    let full_path = Path::new(&project_path).join(&relative_path);
    
    // Security check
    if !full_path.starts_with(&project_path) {
        return Err("Path traversal attempt detected".to_string());
    }

    fs::create_dir_all(full_path)
        .map_err(|e| format!("Failed to create directory: {}", e))
}

/// Delete a file
#[tauri::command]
pub async fn delete_project_file(
    project_path: String,
    relative_path: String,
) -> Result<(), String> {
    let full_path = Path::new(&project_path).join(&relative_path);
    
    // Security check
    if !full_path.starts_with(&project_path) {
        return Err("Path traversal attempt detected".to_string());
    }

    fs::remove_file(full_path)
        .map_err(|e| format!("Failed to delete file: {}", e))
}

/// Delete a directory (recursively)
#[tauri::command]
pub async fn delete_project_directory(
    project_path: String,
    relative_path: String,
) -> Result<(), String> {
    let full_path = Path::new(&project_path).join(&relative_path);
    
    // Security check
    if !full_path.starts_with(&project_path) {
        return Err("Path traversal attempt detected".to_string());
    }

    fs::remove_dir_all(full_path)
        .map_err(|e| format!("Failed to delete directory: {}", e))
}

/// List files and directories in a path
#[tauri::command]
pub async fn list_project_files(
    project_path: String,
    relative_path: Option<String>,
) -> Result<Vec<FileInfo>, String> {
    let base_path = Path::new(&project_path);
    let full_path = if let Some(rel_path) = relative_path {
        base_path.join(rel_path)
    } else {
        base_path.to_path_buf()
    };
    
    // Security check
    if !full_path.starts_with(&project_path) {
        return Err("Path traversal attempt detected".to_string());
    }

    let entries = fs::read_dir(full_path)
        .map_err(|e| format!("Failed to read directory: {}", e))?;

    let mut files = Vec::new();

    for entry in entries {
        let entry = entry.map_err(|e| format!("Failed to read entry: {}", e))?;
        let path = entry.path();
        let metadata = entry.metadata()
            .map_err(|e| format!("Failed to read metadata: {}", e))?;

        let name = path
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("")
            .to_string();

        let relative = path
            .strip_prefix(&project_path)
            .ok()
            .and_then(|p| p.to_str())
            .unwrap_or("")
            .to_string();

        let modified = metadata
            .modified()
            .ok()
            .and_then(|t| {
                t.duration_since(std::time::UNIX_EPOCH)
                    .ok()
                    .map(|d| d.as_secs().to_string())
            });

        files.push(FileInfo {
            name,
            path: relative,
            is_dir: metadata.is_dir(),
            size: metadata.len(),
            modified,
        });
    }

    // Sort: directories first, then by name
    files.sort_by(|a, b| {
        match (a.is_dir, b.is_dir) {
            (true, false) => std::cmp::Ordering::Less,
            (false, true) => std::cmp::Ordering::Greater,
            _ => a.name.cmp(&b.name),
        }
    });

    Ok(files)
}

/// Rename or move a file/directory
#[tauri::command]
pub async fn rename_project_item(
    project_path: String,
    old_relative_path: String,
    new_relative_path: String,
) -> Result<(), String> {
    let old_path = Path::new(&project_path).join(&old_relative_path);
    let new_path = Path::new(&project_path).join(&new_relative_path);
    
    // Security checks
    if !old_path.starts_with(&project_path) || !new_path.starts_with(&project_path) {
        return Err("Path traversal attempt detected".to_string());
    }

    fs::rename(old_path, new_path)
        .map_err(|e| format!("Failed to rename: {}", e))
}

/// Get file information
#[tauri::command]
pub async fn get_file_info(
    project_path: String,
    relative_path: String,
) -> Result<FileInfo, String> {
    let full_path = Path::new(&project_path).join(&relative_path);
    
    // Security check
    if !full_path.starts_with(&project_path) {
        return Err("Path traversal attempt detected".to_string());
    }

    let metadata = fs::metadata(&full_path)
        .map_err(|e| format!("Failed to read file info: {}", e))?;

    let name = full_path
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("")
        .to_string();

    let modified = metadata
        .modified()
        .ok()
        .and_then(|t| {
            t.duration_since(std::time::UNIX_EPOCH)
                .ok()
                .map(|d| d.as_secs().to_string())
        });

    Ok(FileInfo {
        name,
        path: relative_path,
        is_dir: metadata.is_dir(),
        size: metadata.len(),
        modified,
    })
}
