// Rotas de cadastro de propriedades e animais.

import type { FastifyInstance } from "fastify";
import { normalizarTag } from "../domain/validators.js";
import { inserirAnimal } from "../database/repositories/animal.js";
import { adicionarEvento } from "../database/repositories/evento.js";
import {
  inserirPropriedade,
  listarPropriedades,
} from "../database/repositories/propriedade.js";
import type { LeituraService } from "../services/leituraService.js";

interface PropriedadeBody {
  nome?: string;
  codigo_sisbov?: string;
  municipio?: string;
  uf?: string;
}

interface AnimalBody {
  brinco_sisbov?: string;
  tag_rfid?: string;
  nome?: string;
  sexo?: string;
  raca?: string;
  pelagem?: string;
  data_nascimento?: string;
  categoria?: string;
  propriedade_origem_id?: number | string;
  observacoes?: string;
}

export async function cadastroRoutes(
  app: FastifyInstance,
  opts: { leituraService: LeituraService }
): Promise<void> {
  const { leituraService } = opts;

  app.get("/api/propriedades", async () => {
    return listarPropriedades();
  });

  app.post<{ Body: PropriedadeBody }>(
    "/api/propriedades",
    async (request, reply) => {
      const nome = (request.body?.nome ?? "").trim();
      const codigo = (request.body?.codigo_sisbov ?? "").trim();
      const municipio = (request.body?.municipio ?? "").trim();
      const uf = (request.body?.uf ?? "").trim();

      if (!nome || !codigo || !uf) {
        return reply
          .code(400)
          .send({ error: "Preencha ao menos Nome, Código SISBOV e UF." });
      }

      try {
        const id = inserirPropriedade(nome, codigo, municipio, uf, null);
        return reply.code(201).send({ id });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return reply.code(400).send({ error: msg });
      }
    }
  );

  app.post<{ Body: AnimalBody }>("/api/animais", async (request, reply) => {
    const body = request.body ?? {};
    const brinco = (body.brinco_sisbov ?? "").trim();
    const tagRaw = (body.tag_rfid ?? "").trim();
    const tag = tagRaw ? normalizarTag(tagRaw) : null;
    const nome = (body.nome ?? "").trim() || null;
    const sexo = (body.sexo ?? "").trim();
    const raca = (body.raca ?? "").trim();
    const pelagem = (body.pelagem ?? "").trim() || null;
    const dnasc = (body.data_nascimento ?? "").trim();
    const categoria = (body.categoria ?? "").trim() || null;
    const obs = (body.observacoes ?? "").trim() || null;
    const propId = Number(body.propriedade_origem_id);

    if (!Number.isInteger(propId) || propId <= 0) {
      return reply
        .code(400)
        .send({ error: "Selecione a propriedade de origem." });
    }

    try {
      const aid = inserirAnimal({
        tag_rfid: tag,
        brinco_sisbov: brinco,
        nome,
        sexo,
        raca,
        pelagem,
        data_nascimento: dnasc,
        categoria,
        propriedade_origem_id: propId,
        observacoes: obs,
      });
      // NOTE (refatoração futura): agrupar em transação com inserirAnimal.
      adicionarEvento(aid, "NASCIMENTO", dnasc, {
        origem_propriedade_id: propId,
      });
      leituraService.limparStatusCadastro();
      return reply.code(201).send({ id: aid, brinco_sisbov: brinco });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return reply.code(400).send({ error: msg });
    }
  });
}