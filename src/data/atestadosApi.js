import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";

export async function selecionarEImportarPlanilha() {
  const caminho = await open({
    multiple: false,
    filters: [{ name: "Excel", extensions: ["xlsx"] }],
  });
  if (!caminho) return null; // usuário cancelou
  return invoke("importar_planilha", { caminho });
}

export async function listarAlunosImportados() {
  return invoke("listar_alunos_importados");
}

// Converte um atestado vindo do Rust (snake_case, lancado 0/1) pro formato do React
function paraFormatoReact(atestado) {
  return {
    id: atestado.id,
    aluno: atestado.aluno,
    turma: atestado.turma,
    dataInicio: atestado.data_inicio,
    dataFim: atestado.data_fim,
    tipo: atestado.tipo,
    observacao: atestado.observacao,
    lancado: Boolean(atestado.lancado),
  };
}

export async function listarAtestados() {
  const resultado = await invoke("listar_atestados");
  return resultado.map(paraFormatoReact);
}

export async function criarAtestado(campos) {
  return invoke("criar_atestado", {
    aluno: campos.aluno,
    turma: campos.turma,
    dataInicio: campos.dataInicio,
    dataFim: campos.dataFim,
    tipo: campos.tipo,
    observacao: campos.observacao,
  });
}

export async function editarAtestado(id, campos) {
  return invoke("editar_atestado", {
    id,
    aluno: campos.aluno,
    turma: campos.turma,
    dataInicio: campos.dataInicio,
    dataFim: campos.dataFim,
    tipo: campos.tipo,
    observacao: campos.observacao,
  });
}

export async function excluirAtestado(id) {
  return invoke("excluir_atestado", { id });
}

export async function alternarLancado(id) {
  return invoke("alternar_lancado", { id });
}
