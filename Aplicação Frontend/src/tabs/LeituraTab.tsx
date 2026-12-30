// Equivalente de _montar_tab_leitura.

import { useEffect, useRef } from "react";
import { getJson, postJson } from "../api";
import type {
  AnimalDetalhesResposta,
  RegistroLeituraSessao,
  StatusMensagem,
} from "../types";

interface LeituraTabProps {
  mqttStatus: StatusMensagem;
  scanStatus: StatusMensagem;
  scanning: boolean;
  tagInput: string;
  onTagInputChange: (v: string) => void;
  historico: RegistroLeituraSessao[];
  animalInfo: AnimalDetalhesResposta | null;
  onAnimalInfoChange: (info: AnimalDetalhesResposta) => void;
}

function formatarAnimalInfo(info: AnimalDetalhesResposta | null): string {
  if (!info) return "Leitura e dados aparecerão aqui...";
  if (!info.encontrado) {
    return `Animal não encontrado para a TAG:\n${info.tag}`;
  }
  const { animal, idade, propriedade } = info;
  const linhas: string[] = [
    "Dados do Animal",
    `Brinco/SISBOV: ${animal.brinco_sisbov}`,
    `TAG RFID (EID): ${animal.tag_rfid || "-"}`,
    `Nome: ${animal.nome || "-"} | Sexo: ${animal.sexo} | Raça: ${animal.raca}`,
    `Pelagem: ${animal.pelagem || "-"} | Categoria: ${animal.categoria || "-"}`,
    `Nascimento: ${animal.data_nascimento} (${idade})`,
    `Status: ${animal.status}`,
  ];
  if (propriedade) {
    linhas.push("");
    linhas.push("Propriedade de Origem");
    linhas.push(
      `Nome: ${propriedade.nome} | Código SISBOV: ${propriedade.codigo_sisbov}`
    );
    linhas.push(
      `Município/UF: ${propriedade.municipio ?? ""}/${propriedade.uf ?? ""}`
    );
  }
  if (animal.observacoes) {
    linhas.push("");
    linhas.push(`Obs.: ${animal.observacoes}`);
  }
  return linhas.join("\n");
}

export function LeituraTab({
  mqttStatus,
  scanStatus,
  scanning,
  tagInput,
  onTagInputChange,
  historico,
  animalInfo,
  onAnimalInfoChange,
}: LeituraTabProps) {
  const endRef = useRef<HTMLTableRowElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [historico.length]);

  const iniciar = async () => {
    try {
      await postJson("/api/leitura/iniciar");
    } catch (err) {
      alert(err instanceof Error ? err.message : String(err));
    }
  };

  const parar = async () => {
    try {
      await postJson("/api/leitura/parar", { msgOk: true });
    } catch (err) {
      alert(err instanceof Error ? err.message : String(err));
    }
  };

  const buscar = async () => {
    const tag = tagInput.trim();
    if (!tag) {
      alert("Informe uma tag RFID para busca.");
      return;
    }
    try {
      const resp = await getJson<AnimalDetalhesResposta>(
        `/api/leitura/animal?tag=${encodeURIComponent(tag)}`
      );
      onAnimalInfoChange(resp);
    } catch (err) {
      alert(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div>
      <div className={`mqtt-bar status-cor-${mqttStatus.cor}`}>
        {mqttStatus.texto}
      </div>

      <div className="toolbar">
        <label htmlFor="tag-leitura">Tag RFID:</label>
        <input
          id="tag-leitura"
          type="text"
          value={tagInput}
          onChange={(e) => onTagInputChange(e.target.value)}
          style={{ width: 240 }}
        />
        <button type="button" onClick={iniciar} disabled={scanning}>
          Iniciar Leitura Contínua
        </button>
        <button type="button" onClick={parar} disabled={!scanning}>
          Parar
        </button>
        <button type="button" onClick={buscar}>
          Buscar Animal
        </button>
        <span className={`status-cor-${scanStatus.cor}`}>
          {scanStatus.texto}
        </span>
      </div>

      <div className="split-layout">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Tag RFID (EPC/EID)</th>
                <th>Evento</th>
                <th>Data/Hora</th>
              </tr>
            </thead>
            <tbody>
              {historico.map((item, idx) => (
                <tr key={`${item.tag}-${item.data_hora}-${idx}`}>
                  <td>{item.tag}</td>
                  <td>{item.evento}</td>
                  <td>{item.data_hora}</td>
                </tr>
              ))}
              <tr ref={endRef} />
            </tbody>
          </table>
        </div>

        <div>
          <h3 style={{ margin: "0 0 8px", fontSize: 15 }}>
            Informações do Animal
          </h3>
          <pre className="info-box">{formatarAnimalInfo(animalInfo)}</pre>
        </div>
      </div>
    </div>
  );
}