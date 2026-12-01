use chrono::Local;
use rusqlite::Connection;
use std::fs;

use crate::paths;

// Gera backups/backup_AAAA-MM-DD.db a partir do banco aberto.
// Se já existir backup do dia, ele é substituído.
pub fn fazer_backup_do_dia(conn: &Connection) -> Result<(), String> {
    let nome = format!("backup_{}.db", Local::now().format("%Y-%m-%d"));
    let destino = paths::dir_backups().join(nome);

    // VACUUM INTO exige que o arquivo de destino não exista
    if destino.exists() {
        fs::remove_file(&destino).map_err(|e| e.to_string())?;
    }

    conn.execute("VACUUM INTO ?1", [destino.to_string_lossy().to_string()])
        .map_err(|e| e.to_string())?;

    Ok(())
}
