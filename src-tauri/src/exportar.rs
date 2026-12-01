use chrono::NaiveDate;
use rust_xlsxwriter::{Format, Workbook};

use crate::db::Atestado;

fn formatar_data(iso: &str) -> String {
    NaiveDate::parse_from_str(iso, "%Y-%m-%d")
        .map(|d| d.format("%d/%m/%Y").to_string())
        .unwrap_or_else(|_| iso.to_string())
}

fn calcular_dias(inicio: &str, fim: &str) -> i64 {
    let i = NaiveDate::parse_from_str(inicio, "%Y-%m-%d");
    let f = NaiveDate::parse_from_str(fim, "%Y-%m-%d");
    match (i, f) {
        (Ok(i), Ok(f)) => (f - i).num_days() + 1,
        _ => 0,
    }
}

pub fn exportar(atestados: &[Atestado], caminho: &str) -> Result<(), String> {
    let e = |err: rust_xlsxwriter::XlsxError| err.to_string();

    let mut workbook = Workbook::new();
    let sheet = workbook.add_worksheet();
    sheet.set_name("Atestados").map_err(e)?;

    let negrito = Format::new().set_bold();
    let cabecalhos = [
        "Aluno",
        "Turma",
        "Início",
        "Fim",
        "Dias",
        "Tipo",
        "Observação",
        "Lançado",
    ];
    for (col, titulo) in cabecalhos.iter().enumerate() {
        sheet
            .write_string_with_format(0, col as u16, *titulo, &negrito)
            .map_err(e)?;
    }

    for (i, a) in atestados.iter().enumerate() {
        let linha = (i + 1) as u32;
        sheet.write_string(linha, 0, &a.aluno).map_err(e)?;
        sheet.write_string(linha, 1, &a.turma).map_err(e)?;
        sheet
            .write_string(linha, 2, formatar_data(&a.data_inicio))
            .map_err(e)?;
        sheet
            .write_string(linha, 3, formatar_data(&a.data_fim))
            .map_err(e)?;
        sheet
            .write_number(linha, 4, calcular_dias(&a.data_inicio, &a.data_fim) as f64)
            .map_err(e)?;
        sheet.write_string(linha, 5, &a.tipo).map_err(e)?;
        sheet.write_string(linha, 6, &a.observacao).map_err(e)?;
        sheet
            .write_string(linha, 7, if a.lancado { "Sim" } else { "Não" })
            .map_err(e)?;
    }

    sheet.autofit();
    workbook.save(caminho).map_err(e)?;
    Ok(())
}
