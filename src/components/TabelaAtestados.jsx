import { useState } from "react";
import { calcularDias } from "../data/mockAtestados";

function formatarData(dataISO) {
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

const CORES_TIPO = {
  "Atestado médico": "bg-teal-50 text-teal-700 ring-teal-600/20",
  "Laudo médico": "bg-amber-50 text-amber-800 ring-amber-600/30",
  "Declaração de comparecimento": "bg-slate-100 text-slate-600 ring-slate-500/20",
  Justificativa: "bg-slate-100 text-slate-600 ring-slate-500/20",
  "Declaração religiosa": "bg-purple-50 text-purple-700 ring-purple-600/20",
};

function BadgeTipo({ tipo }) {
  const classe = CORES_TIPO[tipo] ?? "bg-slate-100 text-slate-600 ring-slate-500/20";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${classe}`}
    >
      {tipo}
    </span>
  );
}

function ModalObservacao({ atestado, onFechar }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={onFechar}
    >
      <div
        className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="mb-1 text-sm font-medium text-slate-500">Observação</h3>
        <p className="mb-4 text-base font-semibold text-slate-800">
          {atestado.aluno}
        </p>
        <p className="whitespace-pre-wrap text-slate-700">
          {atestado.observacao}
        </p>
        <div className="mt-5 flex justify-end">
          <button
            onClick={onFechar}
            className="rounded-md bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TabelaAtestados({ atestados, onEditar, onExcluir, onToggleLancado }) {
  const [observacaoAberta, setObservacaoAberta] = useState(null);
  const [idCopiado, setIdCopiado] = useState(null);

  function copiarNome(atestado) {
    navigator.clipboard.writeText(atestado.aluno);
    setIdCopiado(atestado.id);
    setTimeout(() => setIdCopiado(null), 1500);
  }

  if (atestados.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-12 text-center">
        <p className="text-slate-500">Nenhum atestado encontrado.</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      <table className="w-full min-w-200 text-left text-sm">
        <thead className="sticky top-0 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3 font-medium">Aluno</th>
            <th className="px-4 py-3 font-medium">Turma</th>
            <th className="px-4 py-3 font-medium">Início</th>
            <th className="px-4 py-3 font-medium">Fim</th>
            <th className="px-4 py-3 font-medium">Dias</th>
            <th className="px-4 py-3 font-medium">Tipo</th>
            <th className="px-4 py-3 font-medium">Lançado</th>
            <th className="px-4 py-3 font-medium text-right">Ações</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {atestados.map((atestado) => (
            <tr key={atestado.id} className="hover:bg-slate-50">
              <td className="px-4 py-3 font-medium text-slate-800">
                <span className="inline-flex items-center gap-1.5">
                  {atestado.aluno}
                  <button
                    onClick={() => copiarNome(atestado)}
                    className="cursor-pointer text-slate-400 hover:text-teal-700"
                    title="Copiar nome"
                  >
                    {idCopiado === atestado.id ? "✓" : "📋"}
                  </button>
                  {atestado.observacao && (
                    <button
                      onClick={() => setObservacaoAberta(atestado)}
                      className="cursor-pointer text-slate-400 hover:text-teal-700"
                      title="Ver observação"
                    >
                      ⓘ
                    </button>
                  )}
                </span>
              </td>
              <td className="px-4 py-3 text-slate-600">{atestado.turma}</td>
              <td className="px-4 py-3 tabular-nums text-slate-600">
                {formatarData(atestado.dataInicio)}
              </td>
              <td className="px-4 py-3 tabular-nums text-slate-600">
                {formatarData(atestado.dataFim)}
              </td>
              <td className="px-4 py-3 text-slate-600">
                {calcularDias(atestado.dataInicio, atestado.dataFim)}
              </td>
              <td className="px-4 py-3">
                <BadgeTipo tipo={atestado.tipo} />
              </td>
              <td className="px-4 py-3">
                <button
                  onClick={() => onToggleLancado(atestado.id)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                    atestado.lancado
                      ? "bg-green-50 text-green-700 ring-green-600/20"
                      : "bg-slate-50 text-slate-500 ring-slate-400/20 hover:bg-slate-100"
                  }`}
                >
                  {atestado.lancado ? "✓ Lançado" : "Pendente"}
                </button>
              </td>
              <td className="px-4 py-3 text-right">
                <button
                  onClick={() => onEditar(atestado)}
                  className="mr-3 text-teal-700 hover:underline"
                >
                  Editar
                </button>
                <button
                  onClick={() => onExcluir(atestado.id)}
                  className="text-red-600 hover:underline"
                >
                  Excluir
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {observacaoAberta && (
        <ModalObservacao
          atestado={observacaoAberta}
          onFechar={() => setObservacaoAberta(null)}
        />
      )}
    </div>
  );
}
