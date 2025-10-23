// Prevents additional console window on Windows in release
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod file_ops;
mod dialogs;

use tauri::Manager;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            file_ops::read_project_file,
            file_ops::write_project_file,
            file_ops::create_project_file,
            file_ops::create_project_directory,
            file_ops::delete_project_file,
            file_ops::delete_project_directory,
            file_ops::list_project_files,
            file_ops::rename_project_item,
            file_ops::get_file_info,
            dialogs::open_folder_dialog,
            dialogs::open_file_dialog,
            dialogs::save_file_dialog,
        ])
        .setup(|app| {
            #[cfg(debug_assertions)]
            {
                let window = app.get_webview_window("main").unwrap();
                window.open_devtools();
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
