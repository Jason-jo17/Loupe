use crate::db::{self, DbBaselineRecord, DbPool, DbRunRecord};
use serde::{Deserialize, Serialize};
use tauri::State;

#[derive(Debug, Serialize, Deserialize)]
pub struct AppInfo {
    pub name: String,
    pub version: String,
    pub platform: String,
    pub local_first: bool,
    pub telemetry_enabled: bool,
}

#[tauri::command]
pub async fn save_run_db(state: State<'_, DbPool>, run: DbRunRecord) -> Result<(), String> {
    db::insert_run(&state, &run)
        .await
        .map_err(|e| format!("Failed to save run to SQLite: {}", e))
}

#[tauri::command]
pub async fn get_runs_db(state: State<'_, DbPool>) -> Result<Vec<DbRunRecord>, String> {
    db::get_runs(&state)
        .await
        .map_err(|e| format!("Failed to load runs from SQLite: {}", e))
}

#[tauri::command]
pub async fn delete_run_db(state: State<'_, DbPool>, id: String) -> Result<(), String> {
    db::delete_run(&state, &id)
        .await
        .map_err(|e| format!("Failed to delete run: {}", e))
}

#[tauri::command]
pub async fn save_baseline_db(state: State<'_, DbPool>, baseline: DbBaselineRecord) -> Result<(), String> {
    db::insert_baseline(&state, &baseline)
        .await
        .map_err(|e| format!("Failed to save baseline: {}", e))
}

#[tauri::command]
pub async fn get_baselines_db(state: State<'_, DbPool>) -> Result<Vec<DbBaselineRecord>, String> {
    db::get_baselines(&state)
        .await
        .map_err(|e| format!("Failed to load baselines: {}", e))
}

#[tauri::command]
pub fn get_app_info() -> AppInfo {
    AppInfo {
        name: "Loupe Studio".to_string(),
        version: "0.1.0".to_string(),
        platform: std::env::consts::OS.to_string(),
        local_first: true,
        telemetry_enabled: false,
    }
}
