// Ponto de entrada equivalente ao if __name__ == "__main__": do Python.

import { env } from "./config/env.js";
import { closeDb, getDb } from "./database/connection.js";
import { criarBanco } from "./database/schema.js";
import { iniciarMqtt } from "./MQTT/mqttClient.js";
import { criarApp } from "./app.js";

async function main(): Promise<void> {
  criarBanco(getDb());

  const { app, leituraService } = await criarApp();
  const mqttClient = iniciarMqtt(leituraService);

  await app.listen({ port: env.port, host: env.host });

  const encerrar = async (): Promise<void> => {
    leituraService.dispose();
    mqttClient.end(true);
    await app.close();
    closeDb();
    process.exit(0);
  };

  process.once("SIGINT", () => void encerrar());
  process.once("SIGTERM", () => void encerrar());
}

main().catch((err) => {
  console.error("Falha ao iniciar o servidor:", err);
  process.exit(1);
});