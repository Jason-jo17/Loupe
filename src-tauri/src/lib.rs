pub mod cli;
pub mod commands;
pub mod db;

use std::path::PathBuf;

fn get_database_path() -> PathBuf {
    if let Some(mut dir) = dirs_next::data_local_dir().or_else(dirs_next::home_dir) {
        dir.push(".loupe");
        dir.push("loupe.db");
        dir
    } else {
        PathBuf::from("loupe.db")
    }
}

// Fallback directory resolver if dirs_next isn't present
mod dirs_next {
    use std::path::PathBuf;
    pub fn data_local_dir() -> Option<PathBuf> {
        std::env::var_os("LOCALAPPDATA")
            .map(PathBuf::from)
            .or_else(|| std::env::var_os("HOME").map(PathBuf::from))
    }
    pub fn home_dir() -> Option<PathBuf> {
        std::env::var_os("USERPROFILE")
            .map(PathBuf::from)
            .or_else(|| std::env::var_os("HOME").map(PathBuf::from))
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let rt = tokio::runtime::Runtime::new().expect("Failed to create Tokio runtime");
    let db_path = get_database_path();
    let db_path_str = db_path.to_string_lossy().to_string();

    let pool = rt
        .block_on(async { db::init_pool(&db_path_str).await })
        .expect("Failed to initialize SQLite database for Loupe");

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(pool)
        .invoke_handler(tauri::generate_handler![
            commands::save_run_db,
            commands::get_runs_db,
            commands::delete_run_db,
            commands::save_baseline_db,
            commands::get_baselines_db,
            commands::get_app_info
        ])
        .run(tauri::generate_context!())
        .expect("error while running Loupe tauri application");
}
