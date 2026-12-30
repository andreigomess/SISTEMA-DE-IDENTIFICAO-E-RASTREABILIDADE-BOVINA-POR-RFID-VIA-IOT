// Cliente MQTT.js v5 que substitui o paho-mqtt e entrega as mensagens ao LeituraService.

import mqtt, { type MqttClient } from "mqtt";
import { env } from "../config/env.js";
import type { LeituraService } from "../services/leituraService.js";

export function iniciarMqtt(leituraService: LeituraService): MqttClient {
  const brokerUrl = env.mqttBroker.includes("://")
    ? env.mqttBroker
    : `mqtt://${env.mqttBroker}`;

  leituraService.atualizarStatusMqtt(
    `MQTT: conectando em ${env.mqttBroker}:${env.mqttPort}...`,
    "orange"
  );

  // NOTE (refatoração futura): evoluir para QoS 1, sessão persistente (clean: false),
  // credenciais/TLS e tópico de LWT.
  const client = mqtt.connect(brokerUrl, {
    port: env.mqttPort,
    keepalive: 60,
    reconnectPeriod: 2000,
  });

  client.on("connect", () => {
    client.subscribe(env.mqttTopic, (err) => {
      if (err) {
        leituraService.atualizarStatusMqtt(
          `MQTT: falha ao assinar tópico (${err.message})`,
          "red"
        );
      } else {
        leituraService.atualizarStatusMqtt(
          `MQTT: conectado | tópico: ${env.mqttTopic}`,
          "green"
        );
      }
    });
  });

  client.on("reconnect", () => {
    leituraService.atualizarStatusMqtt(
      "MQTT: desconectado (reconectando...)",
      "red"
    );
  });

  client.on("offline", () => {
    leituraService.atualizarStatusMqtt(
      "MQTT: desconectado (reconectando...)",
      "red"
    );
  });

  client.on("error", (err) => {
    leituraService.atualizarStatusMqtt(
      `MQTT: erro (${err.message})`,
      "red"
    );
  });

  client.on("message", (_topic, payloadBuffer) => {
    const payload = payloadBuffer.toString("utf-8");
    leituraService.tratarMensagemMqtt(payload);
  });

  return client;
}