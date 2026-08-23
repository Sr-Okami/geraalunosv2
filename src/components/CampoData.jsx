import { useState, useEffect, useRef } from "react";
import Calendario from "./Calendario";

function isoParaBr(iso) {
  if (!iso) return "";
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

function brParaIso(br) {
  const match = br.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;

  const [, dia, mes, ano] = match;
  const data = new Date(`${ano}-${mes}-${dia}`);
  const valida =
    data.getFullYear() === Number(ano) &&
    data.getMonth() + 1 === Number(mes) &&
    data.getDate() === Number(dia);

  return valida ? `${ano}-${mes}-${dia}` : null;
}

function aplicarMascara(valor) {
  const digitos = valor.replace(/\D/g, "").slice(0, 8);
  const partes = [
    digitos.slice(0, 2),
    digitos.slice(2, 4),
    digitos.slice(4, 8),
  ].filter(Boolean);
  return partes.join("/");
}

export default function CampoData({ value, onChange, className }) {
  const [texto, setTexto] = useState(isoParaBr(value));
  const [invalido, setInvalido] = useState(false);
  const [calendarioAberto, setCalendarioAberto] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    setTexto(isoParaBr(value));
    setInvalido(false);
  }, [value]);

  // Fecha o calendário se o usuário clicar fora dele
  useEffect(() => {
    function handleClickFora(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setCalendarioAberto(false);
      }
    }
    document.addEventListener("mousedown", handleClickFora);
    return () => document.removeEventListener("mousedown", handleClickFora);
  }, []);

  function handleChange(e) {
    const comMascara = aplicarMascara(e.target.value);
    setTexto(comMascara);

    if (comMascara.length < 10) {
      setInvalido(false);
      return;
    }

    const iso = brParaIso(comMascara);
    if (iso) {
      setInvalido(false);
      onChange(iso);
    } else {
      setInvalido(true);
    }
  }

  function handleSelecionarNoCalendario(iso) {
    onChange(iso);
    setCalendarioAberto(false);
  }

  return (
    <div className="relative" ref={containerRef}>
      <div className="relative">
        <input
          type="text"
          inputMode="numeric"
          value={texto}
          onChange={handleChange}
          placeholder="DD/MM/AAAA"
          className={`${className} pr-9 ${invalido ? "border-red-400" : ""}`}
        />
        <button
          type="button"
          onClick={() => setCalendarioAberto((aberto) => !aberto)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-700"
          title="Abrir calendário"
        >
          📅
        </button>
      </div>

      {invalido && <p className="mt-1 text-xs text-red-600">Data inválida</p>}

      {calendarioAberto && (
        <div className="absolute top-full z-10 mt-1">
          <Calendario valorSelecionado={value} onSelecionar={handleSelecionarNoCalendario} />
        </div>
      )}
    </div>
  );
}
