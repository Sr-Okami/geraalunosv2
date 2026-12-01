import { useState, useEffect } from "react";
import CampoData from "./CampoData";
import { TIPOS_DOCUMENTO, ROMANOS_TURMA, LETRAS_TURMA } from "../data/mockAtestados";
import { listarAlunosImportados } from "../data/atestadosApi";

const CAMPOS_VAZIOS = {
  aluno: "",
  turma: "",
  dataInicio: "",
  dataFim: "",
  tipo: TIPOS_DOCUMENTO[0],
  observacao: "",
};

// Remove acentos e põe em minúsculas, pra busca não depender disso
function normalizar(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const ARABICO_PARA_ROMANO = { 2: "II", 3: "III", 4: "IV", 5: "V" };

// Converte a turma vinda da planilha pro padrão "II - A".
// Aceita "Infantil 2 - A", "2 - A", "II - A", "Infantil II - A".
// Retorna "" se não bater com nenhum padrão.
function converterTurma(turmaPlanilha) {
  const match = turmaPlanilha
    .trim()
    .match(/^(?:Infantil\s*)?(II|III|IV|V|2|3|4|5)\s*-\s*([A-F])$/i);
  if (!match) return "";

  const numero = match[1].toUpperCase();
  const romano = ARABICO_PARA_ROMANO[numero] ?? numero;
  return `${romano} - ${match[2].toUpperCase()}`;
}

export default function FormAtestado({ atestadoEditando, onSalvar, onCancelar }) {
  const [campos, setCampos] = useState(CAMPOS_VAZIOS);
  const [erro, setErro] = useState("");
  const [alunosImportados, setAlunosImportados] = useState([]);
  const [sugestoesAbertas, setSugestoesAbertas] = useState(false);

  useEffect(() => {
    setCampos(atestadoEditando ?? CAMPOS_VAZIOS);
    setErro("");
  }, [atestadoEditando]);

  useEffect(() => {
    listarAlunosImportados()
      .then(setAlunosImportados)
      .catch((e) => console.error("Erro ao carregar alunos importados:", e));
  }, []);

  function atualizar(campo, valor) {
    setCampos((prev) => ({ ...prev, [campo]: valor }));
  }

  const termo = normalizar(campos.aluno.trim());
  const sugestoes =
    termo.length >= 2
      ? alunosImportados
          .filter((a) => normalizar(a.aluno).includes(termo))
          .slice(0, 8)
      : [];

  function escolherSugestao(sugestao) {
    const turmaConvertida = converterTurma(sugestao.turma);
    setCampos((prev) => ({
      ...prev,
      aluno: sugestao.aluno,
      turma: turmaConvertida || prev.turma,
    }));
    setSugestoesAbertas(false);
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!campos.aluno.trim()) {
      setErro("Informe o nome do aluno.");
      return;
    }
    const [numeroTurma, letraTurma] = campos.turma.split(" - ");
    if (!numeroTurma || !letraTurma) {
      setErro("Selecione a turma (número e letra).");
      return;
    }
    if (!campos.dataInicio || !campos.dataFim) {
      setErro("Informe as duas datas.");
      return;
    }
    if (campos.dataFim < campos.dataInicio) {
      setErro("A data final não pode ser antes da data de início.");
      return;
    }

    onSalvar(campos);
  }

  const editando = atestadoEditando != null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl">
        <h2 className="mb-4 text-lg font-bold text-slate-800">
          {editando ? "Editar atestado" : "Novo atestado"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Aluno
            </label>
            <input
              type="text"
              value={campos.aluno}
              onChange={(e) => {
                atualizar("aluno", e.target.value);
                setSugestoesAbertas(true);
              }}
              onFocus={() => setSugestoesAbertas(true)}
              onBlur={() => setSugestoesAbertas(false)}
              autoComplete="off"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              placeholder="Nome completo"
            />

            {sugestoesAbertas && sugestoes.length > 0 && (
              <ul className="absolute left-0 right-0 top-full z-20 mt-1 max-h-56 overflow-auto rounded-md border border-slate-200 bg-white shadow-lg">
                {sugestoes.map((s, i) => (
                  <li key={`${s.aluno}-${s.turma}-${i}`}>
                    <button
                      type="button"
                      // onMouseDown (e não onClick) pra disparar antes do onBlur do input fechar a lista
                      onMouseDown={(e) => {
                        e.preventDefault();
                        escolherSugestao(s);
                      }}
                      className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-teal-50"
                    >
                      <span className="text-slate-800">{s.aluno}</span>
                      <span className="ml-3 text-xs text-slate-400">{s.turma}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Turma
              </label>
              <div className="flex gap-2">
                <select
                  value={campos.turma.split(" - ")[0] || ""}
                  onChange={(e) => {
                    const letraAtual = campos.turma.split(" - ")[1] || "";
                    atualizar("turma", `${e.target.value} - ${letraAtual}`);
                  }}
                  className="w-1/2 rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                >
                  <option value="">Nº</option>
                  {ROMANOS_TURMA.map((romano) => (
                    <option key={romano} value={romano}>
                      {romano}
                    </option>
                  ))}
                </select>

                <select
                  value={campos.turma.split(" - ")[1] || ""}
                  onChange={(e) => {
                    const numeroAtual = campos.turma.split(" - ")[0] || "";
                    atualizar("turma", `${numeroAtual} - ${e.target.value}`);
                  }}
                  className="w-1/2 rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                >
                  <option value="">Letra</option>
                  {LETRAS_TURMA.map((letra) => (
                    <option key={letra} value={letra}>
                      {letra}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Tipo
              </label>
              <select
                value={campos.tipo}
                onChange={(e) => atualizar("tipo", e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              >
                {TIPOS_DOCUMENTO.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {tipo}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Data início
              </label>
              <CampoData
                value={campos.dataInicio}
                onChange={(iso) => atualizar("dataInicio", iso)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Data fim
              </label>
              <CampoData
                value={campos.dataFim}
                onChange={(iso) => atualizar("dataFim", iso)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Observação{" "}
              <span className="font-normal text-slate-400">(opcional)</span>
            </label>
            <textarea
              value={campos.observacao}
              onChange={(e) => atualizar("observacao", e.target.value)}
              rows={2}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
              placeholder="Detalhe visível ao passar o mouse na tabela"
            />
          </div>

          {erro && <p className="text-sm text-red-600">{erro}</p>}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onCancelar}
              className="rounded-md px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
            >
              {editando ? "Salvar alterações" : "Criar atestado"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
