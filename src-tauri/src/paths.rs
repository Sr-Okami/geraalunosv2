use std::fs;
use std::path::PathBuf;

pub fn dir_base() -> PathBuf {
    // Em dev, current_exe() aponta pra target/debug/. Em produção (build final),
    // aponta pra pasta onde o .exe realmente está (o pendrive).
    std::env::current_exe()
        .expect("Não foi possível localizar o executável")
        .parent()
        .expect("Não foi possível localizar a pasta do executável")
        .to_path_buf()
}

pub fn dir_dados() -> PathBuf {
    dir_base().join("dados")
}

pub fn dir_logs() -> PathBuf {
    dir_base().join("logs")
}

pub fn dir_backups() -> PathBuf {
    dir_base().join("backups")
}

pub fn dir_importados() -> PathBuf {
    dir_base().join("Importados")
}

pub fn dir_resources() -> PathBuf {
    dir_base().join("resources")
}

pub fn caminho_config() -> PathBuf {
    dir_base().join("config.json")
}

pub fn caminho_banco() -> PathBuf {
    dir_dados().join("dados.db")
}

// Garante que toda a estrutura de pastas existe, criando o que faltar.
pub fn garantir_estrutura() {
    for dir in [
        dir_dados(),
        dir_logs(),
        dir_backups(),
        dir_importados(),
        dir_resources(),
    ] {
        fs::create_dir_all(&dir).expect("Falha ao criar estrutura de pastas");
    }
}
