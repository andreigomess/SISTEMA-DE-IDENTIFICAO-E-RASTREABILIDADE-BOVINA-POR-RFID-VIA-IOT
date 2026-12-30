// Controles da aba Leitura RFID e captura de tag para a aba Cadastro.

import type { FastifyInstance } from "fastify";
import type { LeituraService } from "../services/leituraService.js";

export async function leituraRoutes(
  app: FastifyInstance,
  opts: { leituraService: LeituraService }
): Promise<void> {
  const { leituraService } = opts;

  app.post("/api/leitura/iniciar", async () => {
    leituraService.iniciarLeitura();
    return { scanning: true };
  });

  app.post<{ Body: { msgOk?: boolean } }>(
    "/api/leitura/parar",
    async (request) => {
      const msgOk = request.body?.msgOk ?? true;
      leituraService.pararLeitura(msgOk);
      return { scanning: false };
    }
  );

  app.post("/api/leitura/captura-cadastro", async () => {
    const aguardandoTagCadastro = leituraService.alternarCapturaCadastro();
    return { aguardandoTagCadastro };
  });

  app.get<{ Querystring: { tag?: string } }>(
    "/api/leitura/animal",
    async (request, reply) => {
      // NOTE (refatoração futura): Python não aplica normalizar_tag na busca manual.
      const tag = (request.query.tag ?? "").trim();
      if (!tag) {
        return reply
          .code(400)
          .send({ error: "Informe uma tag RFID para busca." });
      }
      return leituraService.buscarDetalhesAnimalPorTag(tag);
    }
  );
}