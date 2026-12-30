// Monta o servidor Fastify, registra as rotas e serve o build estático do frontend 
// (sem precisar de @fastify/static).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Fastify, { type FastifyInstance } from "fastify";
import { LeituraService } from "./services/leituraService.js";
import { statusRoutes } from "./routes/statusRoutes.js";
import { leituraRoutes } from "./routes/leituraRoutes.js";
import { cadastroRoutes } from "./routes/cadastroRoutes.js";
import { eventoRoutes } from "./routes/eventoRoutes.js";
import { relatorioRoutes } from "./routes/relatorioRoutes.js";

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".map": "application/json; charset=utf-8",
};

export interface AppContext {
  app: FastifyInstance;
  leituraService: LeituraService;
}

export async function criarApp(): Promise<AppContext> {
  const app = Fastify({ logger: true });
  const leituraService = new LeituraService();

  await app.register(statusRoutes, { leituraService });
  await app.register(leituraRoutes, { leituraService });
  await app.register(cadastroRoutes, { leituraService });
  await app.register(eventoRoutes);
  await app.register(relatorioRoutes);

  // Serve o build de produção do frontend (apps/frontend/dist) quando existir.
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const frontendDist = path.resolve(currentDir, "../../Aplicação Frontend/dist");

  app.get("/*", async (request, reply) => {
    const rawUrl = request.url.split("?")[0] || "/";
    if (rawUrl.startsWith("/api/")) {
      return reply.code(404).send({ error: "Rota não encontrada." });
    }
    if (!fs.existsSync(frontendDist)) {
      return reply
        .code(200)
        .type("text/plain; charset=utf-8")
        .send(
          "Backend em execução. Em desenvolvimento, acesse o frontend via Vite (npm run dev:frontend) ou execute npm run build."
        );
    }

    let pathname: string;
    try {
      pathname = decodeURIComponent(rawUrl);
    } catch {
      return reply.code(400).send({ error: "URL inválida." });
    }

    const candidato = path.resolve(
      frontendDist,
      pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "")
    );
    const rel = path.relative(frontendDist, candidato);
    if (rel.startsWith("..") || path.isAbsolute(rel)) {
      return reply.code(403).send({ error: "Acesso negado." });
    }

    if (fs.existsSync(candidato) && fs.statSync(candidato).isFile()) {
      const ext = path.extname(candidato);
      const mime = MIME_TYPES[ext] ?? "application/octet-stream";
      return reply.type(mime).send(fs.readFileSync(candidato));
    }

    // Fallback SPA para rotas sem extensão
    if (!path.extname(pathname)) {
      const indexFile = path.join(frontendDist, "index.html");
      if (fs.existsSync(indexFile)) {
        return reply
          .type("text/html; charset=utf-8")
          .send(fs.readFileSync(indexFile));
      }
    }

    return reply.code(404).send({ error: "Arquivo não encontrado." });
  });

  return { app, leituraService };
}