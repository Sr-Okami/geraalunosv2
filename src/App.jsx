import { useState, useMemo, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { calcularDias } from "./data/mockAtestados";
import {
  listarAtestados,
  criarAtestado,
  editarAtestado,
  excluirAtestado,
  alternarLancado,
  selecionarEImportarPlanilha,
  exportarParaXlsx,
} from "./data/atestadosApi";
import TabelaAtestados from "./components/TabelaAtestados";
import FiltroBar from "./components/FiltroBar";
import FormAtestado from "./components/FormAtestado";
import "./App.css";

function App() {
  const [atestados, setAtestados] = useState([]);

  const [filtros, setFiltros] = useState({
    busca: "",
    turma: "",
    tipo: "",
    mes: "",
    ordenacao: "nome",
  });

  async function recarregar() {
    const dados = await listarAtestados();
    setAtestados(dados);
  }
  async function handleImportar() {
    try {
      const alunos = await selecionarEImportarPlanilha();
      if (alunos) {
        alert(`${alunos.length} aluno(s) importado(s) com sucesso.`);
      }
    } catch (erro) {
      alert(`Erro ao importar: ${erro}`);
    }
  }
  async function handleExportar() {
    try {
      const caminho = await exportarParaXlsx();
      if (caminho) alert(`Planilha exportada em:\n${caminho}`);
    } catch (erro) {
      alert(`Erro ao exportar: ${erro}`);
    }
  }

  useEffect(() => {
    recarregar();
  }, []);

  // null = modal fechado. {} vazio = criando novo. objeto preenchido = editando.
  const [atestadoEditando, setAtestadoEditando] = useState(undefined);
  const modalAberto = atestadoEditando !== undefined;

  const turmasDisponiveis = useMemo(() => {
    const turmas = new Set(atestados.map((a) => a.turma));
    return [...turmas].sort();
  }, [atestados]);

  const MESES_NOME = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
  ];

  const mesesDisponiveis = useMemo(() => {
    const chaves = new Set(atestados.map((a) => a.dataInicio.slice(0, 7))); // "2026-08"
    return [...chaves]
      .sort()
      .reverse() // meses mais recentes primeiro
      .map((chave) => {
        const [ano, mes] = chave.split("-");
        return { valor: chave, rotulo: `${MESES_NOME[Number(mes) - 1]}/${ano}` };
      });
  }, [atestados]);

  const atestadosFiltrados = useMemo(() => {
    let resultado = atestados;

    if (filtros.busca) {
      const buscaLower = filtros.busca.toLowerCase();
      resultado = resultado.filter((a) =>
        a.aluno.toLowerCase().includes(buscaLower)
      );
    }

    if (filtros.mes) {
      resultado = resultado.filter((a) => a.dataInicio.slice(0, 7) === filtros.mes);
    }

    if (filtros.turma) {
      resultado = resultado.filter((a) => a.turma === filtros.turma);
    }

    if (filtros.tipo === "__com_observacao__") {
      resultado = resultado.filter((a) => a.observacao && a.observacao.trim() !== "");
    } else if (filtros.tipo) {
      resultado = resultado.filter((a) => a.tipo === filtros.tipo);
    }

    resultado = [...resultado].sort((a, b) => {
      if (filtros.ordenacao === "nome") {
        return a.aluno.localeCompare(b.aluno);
      }
      if (filtros.ordenacao === "dataRecente") {
        return new Date(b.dataInicio) - new Date(a.dataInicio);
      }
      if (filtros.ordenacao === "maisDias") {
        const diasA = calcularDias(a.dataInicio, a.dataFim);
        const diasB = calcularDias(b.dataInicio, b.dataFim);
        return diasB - diasA;
      }
      if (filtros.ordenacao === "ultimaEntrada") {
        return new Date(b.dataInicio) - new Date(a.dataInicio);
      }
      return 0;
    });

    return resultado;
  }, [atestados, filtros]);

  function handleNovo() {
    setAtestadoEditando(null); // null = formulário vazio (criar)
  }

  function handleEditar(atestado) {
    setAtestadoEditando(atestado);
  }

  async function handleExcluir(id) {
    const atestado = atestados.find((a) => a.id === id);
    const confirmar = window.confirm(
      `Excluir o atestado de ${atestado.aluno}? Essa ação não pode ser desfeita.`
    );
    if (confirmar) {
      await excluirAtestado(id);
      await recarregar();
    }
  }

  async function handleSalvar(campos) {
    if (atestadoEditando && atestadoEditando.id) {
      await editarAtestado(atestadoEditando.id, campos);
    } else {
      await criarAtestado(campos);
    }
    setAtestadoEditando(undefined);
    await recarregar();
  }

  async function handleToggleLancado(id) {
    await alternarLancado(id);
    await recarregar();
  }

  function handleCancelar() {
    setAtestadoEditando(undefined);
  }

  return (
    <main className="flex h-screen flex-col overflow-hidden bg-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col overflow-hidden">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Atestados Médicos
            </h1>
            <p className="text-sm text-slate-500">
              {atestadosFiltrados.length} de {atestados.length} atestado(s)
            </p>
          </div>
          <button
            onClick={handleNovo}
            className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
          >
            + Novo atestado
          </button>
          <button
            onClick={handleExportar}
            className="mr-3 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Exportar .xlsx
          </button>
          <button
            onClick={handleImportar}
            className="mr-3 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Importar planilha
          </button>
        </header>

        <FiltroBar
          filtros={filtros}
          onFiltrosChange={setFiltros}
          turmasDisponiveis={turmasDisponiveis}
          mesesDisponiveis={mesesDisponiveis}
        />
        <div className="flex-1 overflow-auto">
          <TabelaAtestados
            atestados={atestadosFiltrados}
            onToggleLancado={handleToggleLancado}
            onEditar={handleEditar}
            onExcluir={handleExcluir}
          />
        </div>

        {modalAberto && (
          <FormAtestado
            atestadoEditando={atestadoEditando}
            onSalvar={handleSalvar}
            onCancelar={handleCancelar}
          />
        )}
      </div>
    </main>
  );
}

export default App;
