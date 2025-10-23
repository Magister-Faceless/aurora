/// Open a folder picker dialog
#[tauri::command]
pub async fn open_folder_dialog() -> Result<Option<String>, String> {
    let folder = rfd::AsyncFileDialog::new()
        .set_title("Select Project Folder")
        .pick_folder()
        .await;
    
    Ok(folder.map(|f| f.path().to_string_lossy().to_string()))
}

/// Open a file picker dialog
#[tauri::command]
pub async fn open_file_dialog(title: Option<String>) -> Result<Option<String>, String> {
    let mut dialog = rfd::AsyncFileDialog::new();
    
    if let Some(t) = title {
        dialog = dialog.set_title(&t);
    }
    
    let file = dialog.pick_file().await;
    
    Ok(file.map(|f| f.path().to_string_lossy().to_string()))
}

/// Save file dialog
#[tauri::command]
pub async fn save_file_dialog(
    title: Option<String>,
    default_name: Option<String>,
) -> Result<Option<String>, String> {
    let mut dialog = rfd::AsyncFileDialog::new();
    
    if let Some(t) = title {
        dialog = dialog.set_title(&t);
    }
    
    if let Some(name) = default_name {
        dialog = dialog.set_file_name(&name);
    }
    
    let file = dialog.save_file().await;
    
    Ok(file.map(|f| f.path().to_string_lossy().to_string()))
}
