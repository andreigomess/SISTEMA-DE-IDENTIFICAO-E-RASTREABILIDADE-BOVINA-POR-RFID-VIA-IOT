// Carrega .env opcionalmente (sem dependências extras) 
// e expõe as mesmas constantes do script Python.

import fs from "node:fs";
import path from "node:path";

function carregarEnvArquivo(): void {
  const candidatos = [
    path.resolve(process.cwd(), ".env"),
    path.resolve(process.cwd(), "../../.env"),
  ];
  const envPath = candidatos.find((p) => fs.existsSync(p));
  if (!envPath) return;

  const conteudo = fs.readFileSync(envPath, "utf-8");
  for (const linhaBruta of conteudo.split(/\r?\n/)) {
    const linha = linhaBruta.trim();
    if (!linha || linha.startsWith("#")) continue;

    const idx = linha.indexOf("=");
    if (idx === -1) continue;

    const chave = linha.slice(0, idx).trim();
    let valor = linha.slice(idx + 1).trim();
    if (
      (valor.startsWith('"') && valor.endsWith('"')) ||
      (valor.startsWith("'") && valor.endsWith("'"))
    ) {
      valor = valor.slice(1, -1);
    }
    if (process.env[chave] === undefined) {
      process.env[chave] = valor;
    }
  }
}

function lerNumero(nome: string, padrao: number): number {
  const bruto = process.env[nome];
  if (bruto === undefined || bruto.trim() === "") return padrao;
  const n = Number(bruto);
  return Number.isFinite(n) ? n : padrao;
}

carregarEnvArquivo();

export const env = {
  dbName: process.env.DB_NAME?.trim() || "rastreamento.db",
  mqttBroker: process.env.MQTT_BROKER?.trim() || "localhost",
  mqttPort: lerNumero("MQTT_PORT", 1883),
  mqttTopic: process.env.MQTT_TOPIC?.trim() || "fazenda/curral1/leituras",
  debounceRepeatSeconds: lerNumero("DEBOUNCE_REPEAT_SECONDS", 120),
  host: process.env.HOST?.trim() || "0.0.0.0",
  port: lerNumero("PORT", 3001),
};