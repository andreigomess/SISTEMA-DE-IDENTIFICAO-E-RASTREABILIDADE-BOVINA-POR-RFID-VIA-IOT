// Equivalente de _montar_tab_eventos.

import { useState } from "react";
import { getJson, postJson } from "../api";

function hojeIso(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${dia}`;
}

export function EventosTab() {
  const [buscaBrinco, setBuscaBrinco] = useState("");
  const [animalSel, setAnimalSel] = useState<{
    id: number;
    brinco_sisbov: string;
  } | null>(null);
  const [subTab, setSubTab] = useState<"vac" | "mov" | "pes">("vac");

  // Vacinação
  const [vacVacina, setVacVacina] = useState("");
  const [vacDose, setVacDose] = useState("");
  const [vacData, setVacData] = useState(hojeIso());
  const [vacLote, setVacLote] = useState("");
  const [vacResp, setVacResp] = useState("");
  const [vacObs, setVacObs] = useState("");

  // Movimentação
  const [movData, setMovData] = useState(hojeIso());
  const [movGta, setMovGta] = useState("");
  const [movMotivo, setMovMotivo] = useState("");
  const [movOrigemCod, setMovOrigemCod] = useState("");
  const [movDestCod, setMovDestCod] = useState("");

  // Pesagem
  const [pesData, setPesData] = useState(hojeIso());
  const [pesPeso, setPesPeso] = useState("");

  const carregarAnimal = async () => {
    const brinco = buscaBrinco.trim();
    if (!brinco) {
      alert("Informe o Brinco/SISBOV.");
      return;
    }
    try {
      const resp = await getJson<{ id: number; brinco_sisbov: string }>(
        `/api/eventos/animal?brinco=${encodeURIComponent(brinco)}`
      );
      setAnimalSel(resp);
    } catch (err) {
      alert(err instanceof Error ? err.message : String(err));
    }
  };

  const registrarVacinacao = async () => {
    if (!animalSel) {
      alert("Selecione um animal pelo Brinco/SISBOV.");
      return;
    }
    try {
      await postJson("/api/eventos/vacinacao", {
        animal_id: animalSel.id,
        vacina: vacVacina,
        dose: vacDose,
        data_aplicacao: vacData,
        lote: vacLote,
        responsavel: vacResp,
        observacao: vacObs,
      });
      alert("Vacinação registrada.");
      setVacVacina("");
      setVacDose("");
      setVacLote("");
      setVacResp("");
      setVacObs("");
    } catch (err) {
      alert(err instanceof Error ? err.message : String(err));
    }
  };

  const registrarMovimentacao = async () => {
    if (!animalSel) {
      alert("Selecione um animal pelo Brinco/SISBOV.");
      return;
    }
    try {
      await postJson("/api/eventos/movimentacao", {
        animal_id: animalSel.id,
        data_saida: movData,
        gta: movGta,
        motivo: movMotivo,
        cod_origem: movOrigemCod,
        cod_destino: movDestCod,
      });
      alert("Movimentação registrada.");
      setMovGta("");
      setMovMotivo("");
    } catch (err) {
      alert(err instanceof Error ? err.message : String(err));
    }
  };

  const registrarPesagem = async () => {
    if (!animalSel) {
      alert("Selecione um animal pelo Brinco/SISBOV.");
      return;
    }
    try {
      await postJson("/api/eventos/pesagem", {
        animal_id: animalSel.id,
        data_pesagem: pesData,
        peso_kg: pesPeso,
      });
      alert("Pesagem registrada.");
      setPesPeso("");
    } catch (err) {
      alert(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div>
      <div className="card">
        <h3>Selecionar Animal</h3>
        <div className="toolbar" style={{ margin: 0 }}>
          <label htmlFor="evt-brinco">Brinco/SISBOV:</label>
          <input
            id="evt-brinco"
            value={buscaBrinco}
            onChange={(e) => setBuscaBrinco(e.target.value)}
          />
          <button type="button" onClick={carregarAnimal}>
            Carregar
          </button>
          <span className="status-cor-blue">
            {animalSel
              ? `Animal: ${animalSel.brinco_sisbov} | ID: ${animalSel.id}`
              : "Animal: -"}
          </span>
        </div>
      </div>

      <div className="subtabs-bar">
        <button
          type="button"
          className={`tab-btn ${subTab === "vac" ? "active" : ""}`}
          onClick={() => setSubTab("vac")}
        >
          Vacinação
        </button>
        <button
          type="button"
          className={`tab-btn ${subTab === "mov" ? "active" : ""}`}
          onClick={() => setSubTab("mov")}
        >
          Movimentação (GTA)
        </button>
        <button
          type="button"
          className={`tab-btn ${subTab === "pes" ? "active" : ""}`}
          onClick={() => setSubTab("pes")}
        >
          Pesagem
        </button>
      </div>

      <div className="card">
        <div hidden={subTab !== "vac"}>
          <div className="form-grid-wide">
            <div className="field">
              <label htmlFor="vac-vacina">Vacina:</label>
              <input
                id="vac-vacina"
                value={vacVacina}
                onChange={(e) => setVacVacina(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="vac-dose">Dose:</label>
              <input
                id="vac-dose"
                value={vacDose}
                onChange={(e) => setVacDose(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="vac-data">Data Aplicação:</label>
              <input
                id="vac-data"
                type="date"
                value={vacData}
                onChange={(e) => setVacData(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="vac-lote">Lote:</label>
              <input
                id="vac-lote"
                value={vacLote}
                onChange={(e) => setVacLote(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="vac-resp">Responsável:</label>
              <input
                id="vac-resp"
                value={vacResp}
                onChange={(e) => setVacResp(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="vac-obs">Observação:</label>
              <input
                id="vac-obs"
                value={vacObs}
                onChange={(e) => setVacObs(e.target.value)}
              />
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <button type="button" onClick={registrarVacinacao}>
              Registrar Vacinação
            </button>
          </div>
        </div>

        <div hidden={subTab !== "mov"}>
          <div className="form-grid-wide">
            <div className="field">
              <label htmlFor="mov-data">Data Saída:</label>
              <input
                id="mov-data"
                type="date"
                value={movData}
                onChange={(e) => setMovData(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="mov-gta">GTA:</label>
              <input
                id="mov-gta"
                value={movGta}
                onChange={(e) => setMovGta(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="mov-motivo">Motivo:</label>
              <input
                id="mov-motivo"
                value={movMotivo}
                onChange={(e) => setMovMotivo(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="mov-orig">Origem (Código SISBOV):</label>
              <input
                id="mov-orig"
                value={movOrigemCod}
                onChange={(e) => setMovOrigemCod(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="mov-dest">Destino (Código SISBOV):</label>
              <input
                id="mov-dest"
                value={movDestCod}
                onChange={(e) => setMovDestCod(e.target.value)}
              />
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <button type="button" onClick={registrarMovimentacao}>
              Registrar Movimentação
            </button>
          </div>
        </div>

        <div hidden={subTab !== "pes"}>
          <div className="form-grid-wide">
            <div className="field">
              <label htmlFor="pes-data">Data Pesagem:</label>
              <input
                id="pes-data"
                type="date"
                value={pesData}
                onChange={(e) => setPesData(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="pes-peso">Peso (kg):</label>
              <input
                id="pes-peso"
                value={pesPeso}
                onChange={(e) => setPesPeso(e.target.value)}
              />
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <button type="button" onClick={registrarPesagem}>
              Registrar Pesagem
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}