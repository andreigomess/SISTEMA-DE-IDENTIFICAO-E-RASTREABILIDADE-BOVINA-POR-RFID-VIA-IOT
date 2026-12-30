// Equivalente de _montar_tab_cadastro.

import { useEffect, useState } from "react";
import { postJson } from "../api";
import type { PropriedadeResumo, StatusMensagem } from "../types";

const UFS = [
  "AC", "AL", "AM", "AP", "BA", "CE", "DF", "ES", "GO", "MA", "MG", "MS",
  "MT", "PA", "PB", "PE", "PI", "PR", "RJ", "RN", "RO", "RR", "RS", "SC",
  "SE", "SP", "TO",
];

function hojeIso(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${dia}`;
}

interface CadastroTabProps {
  propriedades: PropriedadeResumo[];
  onPropriedadeSalva: () => void;
  aguardandoTagCadastro: boolean;
  cadastroStatus: StatusMensagem;
  tagCapturada: { tag: string; seq: number } | null;
}

export function CadastroTab({
  propriedades,
  onPropriedadeSalva,
  aguardandoTagCadastro,
  cadastroStatus,
  tagCapturada,
}: CadastroTabProps) {
  // Estado da propriedade
  const [propNome, setPropNome] = useState("");
  const [propCodigo, setPropCodigo] = useState("");
  const [propMunicipio, setPropMunicipio] = useState("");
  const [propUf, setPropUf] = useState("GO");

  // Estado do animal
  const [brinco, setBrinco] = useState("");
  const [tag, setTag] = useState("");
  const [nome, setNome] = useState("");
  const [sexo, setSexo] = useState<"M" | "F">("F");
  const [raca, setRaca] = useState("");
  const [pelagem, setPelagem] = useState("");
  const [dnasc, setDnasc] = useState(hojeIso());
  const [categoria, setCategoria] = useState("");
  const [propOrigemId, setPropOrigemId] = useState("");
  const [obs, setObs] = useState("");

  useEffect(() => {
    if (tagCapturada) {
      setTag(tagCapturada.tag);
    }
  }, [tagCapturada]);

  const salvarPropriedade = async () => {
    if (!propNome.trim() || !propCodigo.trim() || !propUf.trim()) {
      alert("Preencha ao menos Nome, Código SISBOV e UF.");
      return;
    }
    try {
      await postJson("/api/propriedades", {
        nome: propNome,
        codigo_sisbov: propCodigo,
        municipio: propMunicipio,
        uf: propUf,
      });
      alert("Propriedade salva.");
      onPropriedadeSalva();
    } catch (err) {
      alert(err instanceof Error ? err.message : String(err));
    }
  };

  const alternarLerRfid = async () => {
    try {
      await postJson("/api/leitura/captura-cadastro");
    } catch (err) {
      alert(err instanceof Error ? err.message : String(err));
    }
  };

  const salvarAnimal = async () => {
    if (!propOrigemId) {
      alert("Selecione a propriedade de origem.");
      return;
    }
    try {
      await postJson("/api/animais", {
        brinco_sisbov: brinco,
        tag_rfid: tag,
        nome,
        sexo,
        raca,
        pelagem,
        data_nascimento: dnasc,
        categoria,
        propriedade_origem_id: Number(propOrigemId),
        observacoes: obs,
      });
      alert(`Animal (${brinco.trim()}) salvo.`);
      setBrinco("");
      setTag("");
      setNome("");
      setRaca("");
      setPelagem("");
      setCategoria("");
      setObs("");
    } catch (err) {
      alert(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div className="cadastro-layout">
      <div className="card">
        <h3>Propriedade</h3>
        <div className="form-grid">
          <label htmlFor="prop-nome">Nome:</label>
          <input
            id="prop-nome"
            value={propNome}
            onChange={(e) => setPropNome(e.target.value)}
          />
          <label htmlFor="prop-cod">Código:</label>
          <input
            id="prop-cod"
            value={propCodigo}
            onChange={(e) => setPropCodigo(e.target.value)}
          />
          <label htmlFor="prop-mun">Município:</label>
          <input
            id="prop-mun"
            value={propMunicipio}
            onChange={(e) => setPropMunicipio(e.target.value)}
          />
          <label htmlFor="prop-uf">UF:</label>
          <select
            id="prop-uf"
            value={propUf}
            onChange={(e) => setPropUf(e.target.value)}
          >
            {UFS.map((uf) => (
              <option key={uf} value={uf}>
                {uf}
              </option>
            ))}
          </select>
        </div>
        <div style={{ marginTop: 12 }}>
          <button type="button" onClick={salvarPropriedade}>
            Salvar Propriedade
          </button>
        </div>
      </div>

      <div className="card">
        <h3>Cadastro de Animal</h3>
        <div className="form-grid-wide">
          <div className="field">
            <label htmlFor="ani-brinco">Brinco/SISBOV (15 dígitos)*:</label>
            <input
              id="ani-brinco"
              value={brinco}
              onChange={(e) => setBrinco(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="ani-tag">TAG RFID (opcional):</label>
            <div className="field-inline">
              <input
                id="ani-tag"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                style={{ flex: 1 }}
              />
              <button type="button" onClick={alternarLerRfid}>
                {aguardandoTagCadastro ? "Cancelar" : "Ler RFID"}
              </button>
            </div>
            {cadastroStatus.texto && (
              <span className={`status-cor-${cadastroStatus.cor}`}>
                {cadastroStatus.texto}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="ani-nome">Nome (opcional):</label>
            <input
              id="ani-nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="ani-sexo">Sexo* (M/F):</label>
            <select
              id="ani-sexo"
              value={sexo}
              onChange={(e) => setSexo(e.target.value as "M" | "F")}
            >
              <option value="M">M</option>
              <option value="F">F</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="ani-raca">Raça*:</label>
            <input
              id="ani-raca"
              value={raca}
              onChange={(e) => setRaca(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="ani-pelagem">Pelagem:</label>
            <input
              id="ani-pelagem"
              value={pelagem}
              onChange={(e) => setPelagem(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="ani-dnasc">Data Nasc.*:</label>
            <input
              id="ani-dnasc"
              type="date"
              value={dnasc}
              onChange={(e) => setDnasc(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="ani-cat">Categoria:</label>
            <input
              id="ani-cat"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="ani-prop">Propriedade de Origem*:</label>
            <select
              id="ani-prop"
              value={propOrigemId}
              onChange={(e) => setPropOrigemId(e.target.value)}
            >
              <option value="">Selecione...</option>
              {propriedades.map((p) => (
                <option key={p.id} value={p.id}>
                  {`${p.id} | ${p.nome} | ${p.codigo_sisbov} | ${p.municipio ?? ""}/${p.uf ?? ""}`}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="ani-obs">Observações:</label>
            <input
              id="ani-obs"
              value={obs}
              onChange={(e) => setObs(e.target.value)}
            />
          </div>
        </div>

        <div style={{ marginTop: 12 }}>
          <button type="button" onClick={salvarAnimal}>
            Salvar Animal
          </button>
        </div>
        <div className="hint">
          * Campos obrigatórios. Ajuste validações em TODO(norma) quando necessário.
        </div>
      </div>
    </div>
  );
}