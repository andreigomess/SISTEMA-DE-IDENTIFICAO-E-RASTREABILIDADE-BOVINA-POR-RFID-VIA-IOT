// Listagem de animais e download do CSV.

import type { FastifyInstance } from "fastify";
import { listarAnimais } from "../database/repositories/animal.js";
import { gerarCsvAnimais } from "../services/csvService.js";

export async function relatorioRoutes(app: FastifyInstance): Promise<void> {
  app.get("/api/animais", async () => {
    return listarAnimais();
  });

  app.get("/api/animais/exportar-csv", async (_request, reply) => {
    const csv = gerarCsvAnimais(listarAnimais());
    return reply
      .header("Content-Type", "text/csv; charset=utf-8")
      .header("Content-Disposition", 'attachment; filename="animais.csv"')
      .send(csv);
  });
}