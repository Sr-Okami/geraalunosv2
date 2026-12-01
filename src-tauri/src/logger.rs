use chrono::Local;
use std::fs::OpenOptions;
use std::io::Write;

use crate::paths;

// Acrescenta uma linha em logs/acoes.log. Se falhar, ignora:
// um problema de log nunca deve impedir o usuário de salvar um atestado.
pub fn registrar(acao: &str, detalhe: &str) {
    let linha = format!(
        "[{}] {} | {}\n",
        Local::now().format("%Y-%m-%d %H:%M:%S"),
        acao,
        detalhe
    );

    let caminho = paths::dir_logs().join("acoes.log");
    if let Ok(mut arquivo) = OpenOptions::new().create(true).append(true).open(caminho) {
        let _ = arquivo.write_all(linha.as_bytes());
    }
}
