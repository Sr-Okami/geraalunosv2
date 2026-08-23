import { TIPOS_DOCUMENTO } from "../data/mockAtestados";

export default function FiltroBar({ filtros, onFiltrosChange, turmasDisponiveis, mesesDisponiveis }) {
  function atualizar(campo, valor) {
    onFiltrosChange({ ...filtros, [campo]: valor });
  }

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white p-4">
      <input
        type="text"
        placeholder="Buscar aluno..."
        value={filtros.busca}
        onChange={(e) => atualizar("busca", e.target.value)}
        className="min-w-50 flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
      />

      <select
        value={filtros.turma}
        onChange={(e) => atualizar("turma", e.target.value)}
        className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
      >
        <option value="">Todas as turmas</option>
        {turmasDisponiveis.map((turma) => (
          <option key={turma} value={turma}>
            {turma}
          </option>
        ))}
      </select>

      <select
        value={filtros.mes}
        onChange={(e) => atualizar("mes", e.target.value)}
        className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
      >
        <option value="">Todos os meses</option>
        {mesesDisponiveis.map((m) => (
          <option key={m.valor} value={m.valor}>
            {m.rotulo}
          </option>
        ))}
      </select>

      <select
        value={filtros.tipo}
        onChange={(e) => atualizar("tipo", e.target.value)}
        className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
      >
        <option value="">Todos os tipos</option>
        <option value="__com_observacao__">Com observação</option>
        {TIPOS_DOCUMENTO.map((tipo) => (
          <option key={tipo} value={tipo}>
            {tipo}
          </option>
        ))}
      </select>

      <select
        value={filtros.ordenacao}
        onChange={(e) => atualizar("ordenacao", e.target.value)}
        className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
      >
        <option value="nome">Ordenar por nome</option>
        <option value="dataRecente">Data mais recente</option>
        <option value="maisDias">Mais dias afastado</option>
        <option value="ultimaEntrada">Última entrada</option>
      </select>

      {(filtros.busca || filtros.turma || filtros.tipo || filtros.mes) && (
        <button
          onClick={() =>
            onFiltrosChange({ busca: "", turma: "", tipo: "", mes: "", ordenacao: filtros.ordenacao })
          }
          className="text-sm text-slate-500 hover:text-slate-700 hover:underline"
        >
          Limpar filtros
        </button>
      )}
    </div>
  );
}
