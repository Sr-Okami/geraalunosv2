use calamine::{open_workbook, Reader, Xlsx};
use serde::Serialize;
use std::fs;
use std::fs::File;
use std::io::BufReader;

use crate::paths;

#[derive(Serialize, Clone)]
pub struct AlunoImportado {
    pub aluno: String,
    pub turma: String,
}

fn extrair_turma_do_nome(nome_arquivo: &str) -> String {
    let sem_extensao = nome_arquivo.trim_end_matches(".xlsx");
    // aceita tanto espaços quanto underscores no nome do arquivo
    let normalizado = sem_extensao.replace('_', " ");

    let sem_prefixo = normalizado
        .split("TURMA - ")
        .nth(1)
        .unwrap_or(normalizado.as_str());

    let mut turma = sem_prefixo.trim().to_string();

    for turno in [" - Manhã", " - Tarde", " - Noite"] {
        if let Some(sem_turno) = turma.strip_suffix(turno).map(|s| s.trim().to_string()) {
            turma = sem_turno;
            break;
        }
    }

    turma
}

fn parsear_arquivo(caminho: &std::path::Path) -> Result<Vec<AlunoImportado>, String> {
    let nome_arquivo = caminho
        .file_name()
        .and_then(|n| n.to_str())
        .ok_or("Nome de arquivo inválido")?;

    let turma = extrair_turma_do_nome(nome_arquivo);

    let mut workbook: Xlsx<BufReader<File>> =
        open_workbook(caminho).map_err(|e: calamine::XlsxError| e.to_string())?;

    let range = workbook
        .worksheet_range_at(0)
        .ok_or("Planilha vazia")?
        .map_err(|e| e.to_string())?;

    let mut linhas = range.rows();
    let cabecalho = linhas.next().ok_or("Planilha sem cabeçalho")?;
    let indice_coluna_aluno = cabecalho
        .iter()
        .position(|c| c.to_string().to_uppercase().contains("ALUNO"))
        .ok_or("Coluna de nome do aluno não encontrada")?;

    Ok(linhas
        .filter_map(|linha| {
            let nome = linha.get(indice_coluna_aluno)?.to_string();
            if nome.trim().is_empty() {
                None
            } else {
                Some(AlunoImportado {
                    aluno: nome.trim().to_string(),
                    turma: turma.clone(),
                })
            }
        })
        .collect())
}

// Copia o arquivo selecionado pra pasta Importados/ e retorna os alunos encontrados.
pub fn importar_e_copiar(caminho_origem: &str) -> Result<Vec<AlunoImportado>, String> {
    let origem = std::path::Path::new(caminho_origem);
    let nome_arquivo = origem.file_name().ok_or("Nome de arquivo inválido")?;
    let destino = paths::dir_importados().join(nome_arquivo);

    fs::copy(origem, &destino).map_err(|e| e.to_string())?;

    parsear_arquivo(&destino)
}

// Lê todos os .xlsx já importados na pasta Importados/ e junta os alunos de todos.
pub fn listar_todos_importados() -> Result<Vec<AlunoImportado>, String> {
    let dir = paths::dir_importados();
    let mut todos = Vec::new();

    let entradas = fs::read_dir(&dir).map_err(|e| e.to_string())?;
    for entrada in entradas {
        let entrada = entrada.map_err(|e| e.to_string())?;
        let caminho = entrada.path();
        if caminho.extension().and_then(|e| e.to_str()) == Some("xlsx") {
            let mut alunos = parsear_arquivo(&caminho)?;
            todos.append(&mut alunos);
        }
    }

    Ok(todos)
}
