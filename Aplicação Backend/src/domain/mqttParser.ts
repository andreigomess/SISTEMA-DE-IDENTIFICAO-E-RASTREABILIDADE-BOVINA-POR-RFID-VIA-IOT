// Equivalente direto de parse_payload_mqtt.

import { normalizarTag } from "./validators.js";

export interface ParsedMqttPayload {
  tag: string | null;
  evento: string | null;
  raw: string;
}

/**
 * Extrai (tag, evento, raw) do payload enviado pela ESP32.
 * Formato esperado: {"epc":"0x...", "evento":"ENTRADA"|"SAIDA"}
 */
export function parsePayloadMqtt(payloadStr: string): ParsedMqttPayload {
  const raw = payloadStr.trim();
  if (!raw) {
    return { tag: null, evento: null, raw: "" };
  }

  let dados: unknown;
  try {
    dados = JSON.parse(raw);
  } catch {
    // Fallback idêntico ao Python caso algum teste publique apenas a string da tag.
    // NOTE (refatoração futura): validar estritamente JSON na etapa de refatoração.
    return { tag: normalizarTag(raw), evento: "ENTRADA", raw };
  }

  if (
    typeof dados === "object" &&
    dados !== null &&
    !Array.isArray(dados) &&
    Boolean((dados as Record<string, unknown>).epc)
  ) {
    const obj = dados as Record<string, unknown>;
    const tag = normalizarTag(String(obj.epc));
    const evento = String(obj.evento ?? "ENTRADA").trim().toUpperCase();
    return { tag, evento, raw };
  }

  return { tag: null, evento: null, raw };
}