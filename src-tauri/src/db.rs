use rusqlite::{Connection, Result};

// Struct = mais ou menos como uma "interface" do TypeScript, mas em Rust
// isso descreve o formato de um atestado tanto pra guardar no banco
// quanto pra mandar pro frontend em JSON.
#[derive(serde::Serialize, serde::Deserialize)]
pub struct Atestado {
    pub id: i64,
    pub aluno: String,
    pub turma: String,
    pub data_inicio: String,
    pub data_fim: String,
    pub tipo: String,
    pub observacao: String,
    pub lancado: bool,
}

// Abre (ou cria, se não existir) o arquivo do banco SQLite
// e garante que a tabela "atestados" existe.
use crate::paths;

pub fn conectar() -> Result<Connection> {
    paths::garantir_estrutura();
    let conn = Connection::open(paths::caminho_banco())?;

    conn.execute(
        "CREATE TABLE IF NOT EXISTS atestados (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            aluno TEXT NOT NULL,
            turma TEXT NOT NULL,
            data_inicio TEXT NOT NULL,
            data_fim TEXT NOT NULL,
            tipo TEXT NOT NULL,
            observacao TEXT NOT NULL DEFAULT '',
            lancado INTEGER NOT NULL DEFAULT 0
        )",
        [],
    )?;

    Ok(conn)
}

pub fn buscar_todos(conn: &Connection) -> std::result::Result<Vec<Atestado>, String> {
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
        .collect::<std::result::Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(atestados)
}
