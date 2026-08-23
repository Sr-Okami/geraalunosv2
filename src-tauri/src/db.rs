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
