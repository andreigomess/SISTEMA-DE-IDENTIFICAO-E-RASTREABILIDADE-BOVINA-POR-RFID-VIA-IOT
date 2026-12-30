// Equivalente de _montar_tab_relatorios.

import { useEffect, useState } from "react";
import { getJson } from "../api";
import type { AnimalListagemRow } from "../types";

export function RelatoriosTab() {
  const [animais, setAnimais] = useState<AnimalListagemRow[]>([]);

  const carregar = async () => {
    try {
      const rows = await getJson<AnimalListagemRow[]>("/api/animais");
      setAnimais(rows);
    } catch (err) {
      alert(err instanceof Error ? err.message : String(err));
    }
  };

  useEffect(() => {
    void carregar();
  }, []);

  const exportarCsv = async () => {
    try {
      const res = await fetch("/api/animais/exportar-csv");
      if (!res.ok) {
        throw new Error(`Erro HTTP ${res.status}`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "animais.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(`Falha ao exportar:\n${err instanceof Error ? err.message : String(err)}`);
    }
  };

  return (
    <div>
      <div className="toolbar">
        <button type="button" onClick={carregar}>
          Atualizar Lista de Animais
        </button>
        <button type="button" onClick={exportarCsv}>
          Exportar CSV (Animais)
        </button>
      </div>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>TAG RFID</th>
              <th>Brinco</th>
              <th>Nome</th>
              <th>Sexo</th>
              <th>Raça</th>
              <th>Pelagem</th>
              <th>Nascimento</th>
              <th>Categoria</th>
              <th>Propriedade</th>
              <th>Cód. SISBOV</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {animais.map((a) => (
              <tr key={a.id}>
                <td>{a.id}</td>
                <td>{a.tag_rfid ?? ""}</td>
                <td>{a.brinco_sisbov}</td>
                <td>{a.nome ?? ""}</td>
                <td>{a.sexo}</td>
                <td>{a.raca}</td>
                <td>{a.pelagem ?? ""}</td>
                <td>{a.data_nascimento}</td>
                <td>{a.categoria ?? ""}</td>
                <td>{a.propriedade}</td>
                <td>{a.codigo_sisbov}</td>
                <td>{a.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}