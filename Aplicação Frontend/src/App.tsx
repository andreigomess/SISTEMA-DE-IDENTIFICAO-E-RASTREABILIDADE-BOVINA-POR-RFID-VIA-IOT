// Mantém a conexão SSE ativa, guarda o estado sincronizado com o backend e alterna entre as 4 abas 
// preservando os campos preenchidos (com hidden, igual ao ttk.Notebook).

import { useCallback, useEffect, useState } from "react";
import { getJson, postJson } from "./api";
import type {
  AnimalDetalhesResposta,
  EstadoSnapshot,
  PropriedadeResumo,
  RegistroLeituraSessao,
  StatusMensagem,
} from "./types";
import { LeituraTab } from "./tabs/LeituraTab";
import { CadastroTab } from "./tabs/CadastroTab";
import { EventosTab } from "./tabs/EventosTab";
import { RelatoriosTab } from "./tabs/RelatoriosTab";

type Aba = "leitura" | "cadastro" | "eventos" | "relatorios";

export function App() {
  const [aba, setAba] = useState<Aba>("leitura");
  const [propriedades, setPropriedades] = useState<PropriedadeResumo[]>([]);

  const [scanning, setScanning] = useState(true);
  const [aguardandoTagCadastro, setAguardandoTagCadastro] = useState(false);
  const [mqttStatus, setMqttStatus] = useState<StatusMensagem>({
    texto: "MQTT: conectando...",
    cor: "orange",
  });
  const [scanStatus, setScanStatus] = useState<StatusMensagem>({
    texto: "",
    cor: "green",
  });
  const [cadastroStatus, setCadastroStatus] = useState<StatusMensagem>({
    texto: "",
    cor: "orange",
  });
  const [tagInput, setTagInput] = useState("");
  const [historico, setHistorico] = useState<RegistroLeituraSessao[]>([]);
  const [animalInfo, setAnimalInfo] = useState<AnimalDetalhesResposta | null>(
    null
  );
  const [tagCapturada, setTagCapturada] = useState<{
    tag: string;
    seq: number;
  } | null>(null);

  const carregarPropriedades = useCallback(async () => {
    try {
      const lista = await getJson<PropriedadeResumo[]>("/api/propriedades");
      setPropriedades(lista);
    } catch (err) {
      console.error("Falha ao listar propriedades:", err);
    }
  }, []);

  const aplicarSnapshot = useCallback((snap: EstadoSnapshot) => {
    setScanning(snap.scanning);
    setAguardandoTagCadastro(snap.aguardandoTagCadastro);
    setMqttStatus(snap.mqttStatus);
    setScanStatus(snap.scanStatus);
    setCadastroStatus(snap.cadastroStatus);
    setTagInput(snap.ultimaTagLeitura);
    setAnimalInfo(snap.ultimoAnimalInfo);
    setHistorico(snap.historicoSessao);
  }, []);

  useEffect(() => {
    void carregarPropriedades();

    const es = new EventSource("/api/stream");
    es.addEventListener("estado", (e) => {
      aplicarSnapshot(JSON.parse((e as MessageEvent).data));
    });
    es.addEventListener("mqtt_status", (e) => {
      setMqttStatus(JSON.parse((e as MessageEvent).data));
    });
    es.addEventListener("scan_status", (e) => {
      setScanStatus(JSON.parse((e as MessageEvent).data));
    });
    es.addEventListener("cadastro_status", (e) => {
      setCadastroStatus(JSON.parse((e as MessageEvent).data));
    });
    es.addEventListener("scanning_changed", (e) => {
      setScanning(JSON.parse((e as MessageEvent).data));
    });
    es.addEventListener("aguardando_changed", (e) => {
      setAguardandoTagCadastro(JSON.parse((e as MessageEvent).data));
    });
    es.addEventListener("tag_capturada", (e) => {
      const data = JSON.parse((e as MessageEvent).data) as { tag: string };
      setTagCapturada((prev) => ({ tag: data.tag, seq: (prev?.seq ?? 0) + 1 }));
    });
    es.addEventListener("leitura_registrada", (e) => {
      const data = JSON.parse((e as MessageEvent).data) as {
        registro: RegistroLeituraSessao;
        animalInfo: AnimalDetalhesResposta | null;
      };
      setHistorico((prev) => [...prev, data.registro]);
      if (data.registro.evento === "ENTRADA") {
        setTagInput(data.registro.tag);
        if (data.animalInfo) {
          setAnimalInfo(data.animalInfo);
        }
      }
    });

    return () => {
      es.close();
    };
  }, [aplicarSnapshot, carregarPropriedades]);

  // Atalho ESC igual ao Python para pausar leitura contínua
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        void postJson("/api/leitura/parar", { msgOk: false });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="app-shell">
      <h1 className="app-title">
        Rastreabilidade Bovina via RFID/MQTT (MAPA/SISBOV)
      </h1>

      <div className="tabs-bar">
        <button
          type="button"
          className={`tab-btn ${aba === "leitura" ? "active" : ""}`}
          onClick={() => setAba("leitura")}
        >
          Leitura RFID
        </button>
        <button
          type="button"
          className={`tab-btn ${aba === "cadastro" ? "active" : ""}`}
          onClick={() => setAba("cadastro")}
        >
          Cadastro (Animal/Propriedade)
        </button>
        <button
          type="button"
          className={`tab-btn ${aba === "eventos" ? "active" : ""}`}
          onClick={() => setAba("eventos")}
        >
          Eventos (Vacinação/Mov./Pesagem)
        </button>
        <button
          type="button"
          className={`tab-btn ${aba === "relatorios" ? "active" : ""}`}
          onClick={() => setAba("relatorios")}
        >
          Consultas/Exportação
        </button>
      </div>

      <div className="panel">
        <div hidden={aba !== "leitura"}>
          <LeituraTab
            mqttStatus={mqttStatus}
            scanStatus={scanStatus}
            scanning={scanning}
            tagInput={tagInput}
            onTagInputChange={setTagInput}
            historico={historico}
            animalInfo={animalInfo}
            onAnimalInfoChange={setAnimalInfo}
          />
        </div>

        <div hidden={aba !== "cadastro"}>
          <CadastroTab
            propriedades={propriedades}
            onPropriedadeSalva={carregarPropriedades}
            aguardandoTagCadastro={aguardandoTagCadastro}
            cadastroStatus={cadastroStatus}
            tagCapturada={tagCapturada}
          />
        </div>

        <div hidden={aba !== "eventos"}>
          <EventosTab />
        </div>

        <div hidden={aba !== "relatorios"}>
          <RelatoriosTab />
        </div>
      </div>
    </div>
  );
}