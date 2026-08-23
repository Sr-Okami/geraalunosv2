mod db;
mod importar;
mod paths;

use db::Atestado;
use rusqlite::Connection;
use std::sync::Mutex;
use tauri::State;

// Essa struct guarda a conexão do banco, protegida pelo Mutex,
// e fica disponível pra qualquer command via State.
struct AppState {
    conn: Mutex<Connection>,
}

#[tauri::command]
fn listar_atestados(state: State<AppState>) -> Result<Vec<Atestado>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    let mut stmt = conn
        .prepare("SELECT id, aluno, turma, data_inicio, data_fim, tipo, observacao, lancado FROM atestados ORDER BY id DESC")
        .map_err(|e| e.to_string())?;

    let atestados = stmt
        .query_map([], |row| {
            Ok(Atestado {
                id: row.get(0)?,
                aluno: row.get(1)?,
                turma: row.get(2)?,
                data_inicio: row.get(3)?,
                data_fim: row.get(4)?,
                tipo: row.get(5)?,
                observacao: row.get(6)?,
                lancado: row.get(7)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(atestados)
}
#[tauri::command]
fn criar_atestado(
    state: State<AppState>,
    aluno: String,
    turma: String,
    data_inicio: String,
    data_fim: String,
    tipo: String,
    observacao: String,
) -> Result<i64, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    conn.execute(
        "INSERT INTO atestados (aluno, turma, data_inicio, data_fim, tipo, observacao, lancado)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, 0)",
        (&aluno, &turma, &data_inicio, &data_fim, &tipo, &observacao),
    )
    .map_err(|e| e.to_string())?;

    Ok(conn.last_insert_rowid())
}

#[tauri::command]
fn editar_atestado(
    state: State<AppState>,
    id: i64,
    aluno: String,
    turma: String,
    data_inicio: String,
    data_fim: String,
    tipo: String,
    observacao: String,
) -> Result<(), String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    conn.execute(
        "UPDATE atestados
         SET aluno = ?1, turma = ?2, data_inicio = ?3, data_fim = ?4, tipo = ?5, observacao = ?6
         WHERE id = ?7",
        (
            &aluno,
            &turma,
            &data_inicio,
            &data_fim,
            &tipo,
            &observacao,
            &id,
        ),
    )
    .map_err(|e| e.to_string())?;

    Ok(())
}

#[tauri::command]
fn excluir_atestado(state: State<AppState>, id: i64) -> Result<(), String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    conn.execute("DELETE FROM atestados WHERE id = ?1", [id])
        .map_err(|e| e.to_string())?;

    Ok(())
}

#[tauri::command]
fn alternar_lancado(state: State<AppState>, id: i64) -> Result<(), String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    conn.execute(
        "UPDATE atestados SET lancado = NOT lancado WHERE id = ?1",
        [id],
    )
    .map_err(|e| e.to_string())?;

    Ok(())
}
#[tauri::command]
fn importar_planilha(caminho: String) -> Result<Vec<importar::AlunoImportado>, String> {
    importar::importar_e_copiar(&caminho)
}

#[tauri::command]
fn listar_alunos_importados() -> Result<Vec<importar::AlunoImportado>, String> {
    importar::listar_todos_importados()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let conn = db::conectar().expect("Falha ao conectar no banco de dados");

    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .manage(AppState {
            conn: Mutex::new(conn),
        })
        .invoke_handler(tauri::generate_handler![
            listar_atestados,
            criar_atestado,
            editar_atestado,
            excluir_atestado,
            alternar_lancado,
            importar_planilha,
            listar_alunos_importados
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
