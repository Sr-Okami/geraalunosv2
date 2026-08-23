import { useState } from "react";

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];
const DIAS_SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

function paraIso(ano, mes, dia) {
  const mesStr = String(mes + 1).padStart(2, "0");
  const diaStr = String(dia).padStart(2, "0");
  return `${ano}-${mesStr}-${diaStr}`;
}

export default function Calendario({ valorSelecionado, onSelecionar }) {
  // Começa exibindo o mês da data selecionada, ou o mês atual se não houver nenhuma
  const dataInicial = valorSelecionado ? new Date(`${valorSelecionado}T00:00`) : new Date();
  const [mesExibido, setMesExibido] = useState(dataInicial.getMonth());
  const [anoExibido, setAnoExibido] = useState(dataInicial.getFullYear());

  const primeiroDiaSemana = new Date(anoExibido, mesExibido, 1).getDay();
  const diasNoMes = new Date(anoExibido, mesExibido + 1, 0).getDate();

  function irParaMesAnterior() {
    if (mesExibido === 0) {
      setMesExibido(11);
      setAnoExibido((a) => a - 1);
    } else {
      setMesExibido((m) => m - 1);
    }
  }

  function irParaProximoMes() {
    if (mesExibido === 11) {
      setMesExibido(0);
      setAnoExibido((a) => a + 1);
    } else {
      setMesExibido((m) => m + 1);
    }
  }

  const celulas = [];
  for (let i = 0; i < primeiroDiaSemana; i++) {
    celulas.push(<div key={`vazio-${i}`} />);
  }
  for (let dia = 1; dia <= diasNoMes; dia++) {
    const iso = paraIso(anoExibido, mesExibido, dia);
    const selecionado = iso === valorSelecionado;
    celulas.push(
      <button
        key={dia}
        type="button"
        onClick={() => onSelecionar(iso)}
        className={`h-8 w-8 rounded-full text-sm hover:bg-teal-100 ${
          selecionado ? "bg-teal-700 text-white hover:bg-teal-700" : "text-slate-700"
        }`}
      >
        {dia}
      </button>
    );
  }

  return (
    <div className="w-64 rounded-lg border border-slate-200 bg-white p-3 shadow-lg">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={irParaMesAnterior}
          className="rounded p-1 text-slate-500 hover:bg-slate-100"
        >
          ‹
        </button>
        <span className="text-sm font-medium text-slate-700">
          {MESES[mesExibido]} {anoExibido}
        </span>
        <button
          type="button"
          onClick={irParaProximoMes}
          className="rounded p-1 text-slate-500 hover:bg-slate-100"
        >
          ›
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-400">
        {DIAS_SEMANA.map((d, i) => (
          <div key={i}>{d}</div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 place-items-center gap-y-1">
        {celulas}
      </div>
    </div>
  );
}
