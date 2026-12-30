// Expõe o estado atual e o stream SSE (/api/stream), 
// substituindo a fila queue.Queue + after(100).

import type { FastifyInstance } from "fastify";
import type { LeituraService } from "../services/leituraService.js";

export async function statusRoutes(
  app: FastifyInstance,
  opts: { leituraService: LeituraService }
): Promise<void> {
  const { leituraService } = opts;

  app.get("/api/estado", async () => {
    return leituraService.getEstado();
  });

  app.get("/api/stream", (request, reply) => {
    reply.hijack();
    reply.raw.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    reply.raw.flushHeaders();

    const enviar = (evento: string, dados: unknown): void => {
      if (reply.raw.writableEnded) return;
      reply.raw.write(`event: ${evento}\n`);
      reply.raw.write(`data: ${JSON.stringify(dados)}\n\n`);
    };

    enviar("estado", leituraService.getEstado());

    const onMqttStatus = (d: unknown) => enviar("mqtt_status", d);
    const onScanStatus = (d: unknown) => enviar("scan_status", d);
    const onCadastroStatus = (d: unknown) => enviar("cadastro_status", d);
    const onScanningChanged = (d: unknown) => enviar("scanning_changed", d);
    const onAguardandoChanged = (d: unknown) => enviar("aguardando_changed", d);
    const onTagCapturada = (d: unknown) => enviar("tag_capturada", d);
    const onLeituraRegistrada = (d: unknown) => enviar("leitura_registrada", d);

    const { emitter } = leituraService;
    emitter.on("mqtt_status", onMqttStatus);
    emitter.on("scan_status", onScanStatus);
    emitter.on("cadastro_status", onCadastroStatus);
    emitter.on("scanning_changed", onScanningChanged);
    emitter.on("aguardando_changed", onAguardandoChanged);
    emitter.on("tag_capturada", onTagCapturada);
    emitter.on("leitura_registrada", onLeituraRegistrada);

    const heartbeat = setInterval(() => {
      if (!reply.raw.writableEnded) {
        reply.raw.write(": ping\n\n");
      }
    }, 25000);

    request.raw.on("close", () => {
      clearInterval(heartbeat);
      emitter.off("mqtt_status", onMqttStatus);
      emitter.off("scan_status", onScanStatus);
      emitter.off("cadastro_status", onCadastroStatus);
      emitter.off("scanning_changed", onScanningChanged);
      emitter.off("aguardando_changed", onAguardandoChanged);
      emitter.off("tag_capturada", onTagCapturada);
      emitter.off("leitura_registrada", onLeituraRegistrada);
    });
  });
}