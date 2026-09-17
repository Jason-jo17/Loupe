use serde::{Deserialize, Serialize};
use sqlx::{sqlite::SqlitePoolOptions, Pool, Row, Sqlite};
use std::path::Path;

pub type DbPool = Pool<Sqlite>;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DbRunRecord {
    pub id: String,
    pub target_url: String,
    pub routes_json: String,
    pub active_route: String,
    pub timestamp: String,
    pub status: String,
    pub summary_json: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DbFindingRecord {
    pub id: String,
    pub run_id: String,
    pub rule_id: String,
    pub impact: String,
    pub description: String,
    pub selector: String,
    pub html: Option<String>,
    pub failure_summary: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DbBaselineRecord {
    pub name: String,
    pub route: String,
    pub viewport: String,
    pub theme: String,
    pub image_path: Option<String>,
    pub timestamp: String,
}

pub async fn init_pool(db_path: &str) -> Result<DbPool, sqlx::Error> {
    if let Some(parent) = Path::new(db_path).parent() {
        let _ = std::fs::create_dir_all(parent);
    }

    let connection_string = format!("sqlite://{}?mode=rwc", db_path);
    let pool = SqlitePoolOptions::new()
        .max_connections(5)
        .connect(&connection_string)
        .await?;

    // Create schema
    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS runs (
            id TEXT PRIMARY KEY,
            target_url TEXT NOT NULL,
            routes_json TEXT NOT NULL,
            active_route TEXT NOT NULL,
            timestamp TEXT NOT NULL,
            status TEXT NOT NULL,
            summary_json TEXT
        );

        CREATE TABLE IF NOT EXISTS findings (
            id TEXT PRIMARY KEY,
            run_id TEXT NOT NULL,
            rule_id TEXT NOT NULL,
            impact TEXT NOT NULL,
            description TEXT NOT NULL,
            selector TEXT NOT NULL,
            html TEXT,
            failure_summary TEXT,
            FOREIGN KEY (run_id) REFERENCES runs(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS baselines (
            name TEXT PRIMARY KEY,
            route TEXT NOT NULL,
            viewport TEXT NOT NULL,
            theme TEXT NOT NULL,
            image_path TEXT,
            timestamp TEXT NOT NULL
        );
        "#,
    )
    .execute(&pool)
    .await?;

    Ok(pool)
}

pub async fn insert_run(pool: &DbPool, run: &DbRunRecord) -> Result<(), sqlx::Error> {
    sqlx::query(
        r#"
        INSERT OR REPLACE INTO runs (id, target_url, routes_json, active_route, timestamp, status, summary_json)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        "#,
    )
    .bind(&run.id)
    .bind(&run.target_url)
    .bind(&run.routes_json)
    .bind(&run.active_route)
    .bind(&run.timestamp)
    .bind(&run.status)
    .bind(&run.summary_json)
    .execute(pool)
    .await?;

    Ok(())
}

pub async fn get_runs(pool: &DbPool) -> Result<Vec<DbRunRecord>, sqlx::Error> {
    let rows = sqlx::query(
        r#"
        SELECT id, target_url, routes_json, active_route, timestamp, status, summary_json
        FROM runs
        ORDER BY timestamp DESC
        LIMIT 50
        "#,
    )
    .fetch_all(pool)
    .await?;

    let runs = rows
        .into_iter()
        .map(|row| DbRunRecord {
            id: row.get(0),
            target_url: row.get(1),
            routes_json: row.get(2),
            active_route: row.get(3),
            timestamp: row.get(4),
            status: row.get(5),
            summary_json: row.get(6),
        })
        .collect();

    Ok(runs)
}

pub async fn get_run_by_id(pool: &DbPool, id: &str) -> Result<Option<DbRunRecord>, sqlx::Error> {
    let row = sqlx::query(
        r#"
        SELECT id, target_url, routes_json, active_route, timestamp, status, summary_json
        FROM runs
        WHERE id = ?
        "#,
    )
    .bind(id)
    .fetch_optional(pool)
    .await?;

    Ok(row.map(|r| DbRunRecord {
        id: r.get(0),
        target_url: r.get(1),
        routes_json: r.get(2),
        active_route: r.get(3),
        timestamp: r.get(4),
        status: r.get(5),
        summary_json: r.get(6),
    }))
}

pub async fn delete_run(pool: &DbPool, id: &str) -> Result<(), sqlx::Error> {
    sqlx::query("DELETE FROM runs WHERE id = ?")
        .bind(id)
        .execute(pool)
        .await?;
    sqlx::query("DELETE FROM findings WHERE run_id = ?")
        .bind(id)
        .execute(pool)
        .await?;
    Ok(())
}

pub async fn insert_baseline(pool: &DbPool, baseline: &DbBaselineRecord) -> Result<(), sqlx::Error> {
    sqlx::query(
        r#"
        INSERT OR REPLACE INTO baselines (name, route, viewport, theme, image_path, timestamp)
        VALUES (?, ?, ?, ?, ?, ?)
        "#,
    )
    .bind(&baseline.name)
    .bind(&baseline.route)
    .bind(&baseline.viewport)
    .bind(&baseline.theme)
    .bind(&baseline.image_path)
    .bind(&baseline.timestamp)
    .execute(pool)
    .await?;

    Ok(())
}

pub async fn get_baselines(pool: &DbPool) -> Result<Vec<DbBaselineRecord>, sqlx::Error> {
    let rows = sqlx::query(
        r#"
        SELECT name, route, viewport, theme, image_path, timestamp
        FROM baselines
        ORDER BY timestamp DESC
        "#,
    )
    .fetch_all(pool)
    .await?;

    let baselines = rows
        .into_iter()
        .map(|row| DbBaselineRecord {
            name: row.get(0),
            route: row.get(1),
            viewport: row.get(2),
            theme: row.get(3),
            image_path: row.get(4),
            timestamp: row.get(5),
        })
        .collect();

    Ok(baselines)
}
