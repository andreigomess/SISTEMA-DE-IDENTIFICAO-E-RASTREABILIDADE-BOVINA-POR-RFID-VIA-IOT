// Concentra todo o estado operacional que antes ficava dentro de App(tk.Tk) 
// (_scanning, _aguardando_tag_cadastro, _ultimas_leituras_ts, histórico da sessão e emissão de eventos para a interface via EventEmitter).

import { EventEmitter } from "node:events";
import { env } from "../config/env.js";
import { parsePayloadMqtt } from "../domain/mqttParser.js";
import {
  calcularIdadeTexto,
  formatLocalDateTime,
} from "../domain/validators.js";
import {
  type AnimalRow,
  obterAnimalPorTag,
} from "../database/repositories/animal.js";
import { registrarLeitura } from "../database/repositories/leitura.js";
import {
  type PropriedadeDetalhe,
  obterPropriedadePorId,
} from "../database/repositories/propriedade.js";

export interface StatusMensagem {
  texto: string;
  cor: string;
}

export interface RegistroLeituraSessao {
  tag: string;
  evento: string;
  data_hora: string;
}

export type AnimalDetalhesResposta =
  | { encontrado: false; tag: string }
  | {
      encontrado: true;
      animal: AnimalRow;
      idade: string;
      propriedade: PropriedadeDetalhe | null;
    };

export interface EstadoSnapshot {
  scanning: boolean;
  aguardandoTagCadastro: boolean;
  mqttStatus: StatusMensagem;
  scanStatus: StatusMensagem;
  cadastroStatus: StatusMensagem;
  ultimaTagLeitura: string;
  ultimoAnimalInfo: AnimalDetalhesResposta | null;
  historicoSessao: RegistroLeituraSessao[];
}

export class LeituraService {
  readonly emitter = new EventEmitter();

  private scanning = true; // Python inicia leitura contínua automaticamente
  private aguardandoTagCadastro = false;
  // NOTE (refatoração futura): adicionar TTL/limite de entradas no mapa de debounce.
  private readonly ultimasLeiturasTs = new Map<string, number>();
  private readonly historicoSessao: RegistroLeituraSessao[] = [];

  private mqttStatus: StatusMensagem = {
    texto: "MQTT: inicializando...",
    cor: "orange",
  };
  private scanStatus: StatusMensagem = {
    texto: "⏳ Aguardando tags via MQTT...",
    cor: "green",
  };
  private cadastroStatus: StatusMensagem = { texto: "", cor: "orange" };
  private ultimaTagLeitura = "";
  private ultimoAnimalInfo: AnimalDetalhesResposta | null = null;
  private clearScanTimer: NodeJS.Timeout | null = null;

  constructor() {
    this.emitter.setMaxListeners(50);
  }

  getEstado(): EstadoSnapshot {
    return {
      scanning: this.scanning,
      aguardandoTagCadastro: this.aguardandoTagCadastro,
      mqttStatus: this.mqttStatus,
      scanStatus: this.scanStatus,
      cadastroStatus: this.cadastroStatus,
      ultimaTagLeitura: this.ultimaTagLeitura,
      ultimoAnimalInfo: this.ultimoAnimalInfo,
      historicoSessao: [...this.historicoSessao],
    };
  }

  atualizarStatusMqtt(texto: string, cor: string): void {
    this.mqttStatus = { texto, cor };
    this.emitter.emit("mqtt_status", this.mqttStatus);
  }

  private emitirScanStatus(texto: string, cor: string): void {
    this.scanStatus = { texto, cor };
    this.emitter.emit("scan_status", this.scanStatus);
  }

  private emitirCadastroStatus(texto: string, cor: string): void {
    this.cadastroStatus = { texto, cor };
    this.emitter.emit("cadastro_status", this.cadastroStatus);
  }

  private cancelarTimerScan(): void {
    if (this.clearScanTimer) {
      clearTimeout(this.clearScanTimer);
      this.clearScanTimer = null;
    }
  }

  iniciarLeitura(): void {
    this.cancelarTimerScan();
    this.scanning = true;
    this.emitirScanStatus("⏳ Aguardando tags via MQTT...", "green");
    this.emitter.emit("scanning_changed", this.scanning);
  }

  pararLeitura(msgOk = true): void {
    this.cancelarTimerScan();
    this.scanning = false;
    this.emitter.emit("scanning_changed", this.scanning);
    if (msgOk) {
      this.emitirScanStatus("⏹️ Leitura pausada", "blue");
      this.clearScanTimer = setTimeout(() => {
        this.clearScanTimer = null;
        if (!this.scanning) {
          this.emitirScanStatus("", "green");
        }
      }, 2000);
    } else {
      this.emitirScanStatus("", "green");
    }
  }

  alternarCapturaCadastro(): boolean {
    if (this.aguardandoTagCadastro) {
      this.aguardandoTagCadastro = false;
      this.emitirCadastroStatus("", "orange");
    } else {
      this.aguardandoTagCadastro = true;
      this.emitirCadastroStatus("Aproxime a tag do R200...", "orange");
    }
    this.emitter.emit("aguardando_changed", this.aguardandoTagCadastro);
    return this.aguardandoTagCadastro;
  }

  limparStatusCadastro(): void {
    this.emitirCadastroStatus("", "orange");
  }

  buscarDetalhesAnimalPorTag(tag: string): AnimalDetalhesResposta {
    const animal = obterAnimalPorTag(tag);
    if (!animal) {
      return { encontrado: false, tag };
    }
    const idade = calcularIdadeTexto(animal.data_nascimento);
    const prop = obterPropriedadePorId(animal.propriedade_origem_id) ?? null;
    return {
      encontrado: true,
      animal,
      idade,
      propriedade: prop,
    };
  }

  tratarMensagemMqtt(payload: string): void {
    const { tag, evento, raw } = parsePayloadMqtt(payload);
    if (!tag || !evento) return;

    // 1. Se o botão "Ler RFID" da aba Cadastro estiver aguardando tag
    if (this.aguardandoTagCadastro && evento === "ENTRADA") {
      this.aguardandoTagCadastro = false;
      this.emitter.emit("aguardando_changed", false);
      this.emitter.emit("tag_capturada", { tag });
      this.emitirCadastroStatus(`✅ TAG capturada: ${tag}`, "green");
    }

    // 2. Se a leitura contínua estiver pausada, ignora no histórico
    if (!this.scanning) return;

    const nowMs = Date.now();
    const chaveDebounce = `${tag}\0${evento}`;
    const ultimoTs = this.ultimasLeiturasTs.get(chaveDebounce);

    if (
      ultimoTs !== undefined &&
      nowMs - ultimoTs < env.debounceRepeatSeconds * 1000
    ) {
      this.emitirScanStatus(
        `↻ ${evento} repetido ignorado (< ${env.debounceRepeatSeconds}s)`,
        "orange"
      );
      return;
    }

    this.ultimasLeiturasTs.set(chaveDebounce, nowMs);

    // Registra leitura no BD (pode falhar por FK se tag não estiver cadastrada)
    let statusMsg = "";
    try {
      registrarLeitura(tag, raw);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      statusMsg = ` (não registrada no BD: ${msg})`;
    }

    const registro: RegistroLeituraSessao = {
      tag,
      evento,
      data_hora: formatLocalDateTime(),
    };
    this.historicoSessao.push(registro);

    let animalInfo: AnimalDetalhesResposta | null = null;
    if (evento === "ENTRADA") {
      this.ultimaTagLeitura = tag;
      animalInfo = this.buscarDetalhesAnimalPorTag(tag);
      this.ultimoAnimalInfo = animalInfo;
    }

    this.emitter.emit("leitura_registrada", { registro, animalInfo });

    const cor = evento === "ENTRADA" ? "blue" : "gray";
    this.emitirScanStatus(`✅ ${evento}: ${tag}${statusMsg}`, cor);
  }

  dispose(): void {
    this.cancelarTimerScan();
  }
}