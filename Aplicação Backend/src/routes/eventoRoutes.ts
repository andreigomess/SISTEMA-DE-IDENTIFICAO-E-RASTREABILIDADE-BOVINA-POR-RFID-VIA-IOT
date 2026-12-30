// Rotas da aba Eventos (Vacinação/Mov./Pesagem).

import type { FastifyInstance } from "fastify";
import { validarCodigoPropriedade, validarGta } from "../domain/validators.js";
import { obterAnimalPorBrinco } from "../database/repositories/animal.js";
import { obterPropriedadePorCodigo } from "../database/repositories/propriedade.js";
import { registrarMovimentacao } from "../database/repositories/movimentacao.js";
import { registrarPesagem } from "../database/repositories/pesagem.js";
import { registrarVacinacao } from "../database/repositories/vacinacao.js";

interface VacinacaoBody {
  animal_id?: number;
  vacina?: string;
  dose?: string;
  data_aplicacao?: string;
  lote?: string;
  responsavel?: string;
  observacao?: string;
}

interface MovimentacaoBody {
  animal_id?: number;
  data_saida?: string;
  gta?: string;
  motivo?: string;
  cod_origem?: string;
  cod_destino?: string;
}

interface PesagemBody {
  animal_id?: number;
  data_pesagem?: string;
  peso_kg?: number | string;
}

export async function eventoRoutes(app: FastifyInstance): Promise<void> {
  app.get<{ Querystring: { brinco?: string } }>(
    "/api/eventos/animal",
    async (request, reply) => {
      const brinco = (request.query.brinco ?? "").trim();
      if (!brinco) {
        return reply.code(400).send({ error: "Informe o Brinco/SISBOV." });
      }
      const animal = obterAnimalPorBrinco(brinco);
      if (!animal) {
        return reply.code(404).send({ error: "Animal não encontrado." });
      }
      return { id: animal.id, brinco_sisbov: animal.brinco_sisbov };
    }
  );

  app.post<{ Body: VacinacaoBody }>(
    "/api/eventos/vacinacao",
    async (request, reply) => {
      const b = request.body ?? {};
      const animalId = Number(b.animal_id);
      if (!Number.isInteger(animalId) || animalId <= 0) {
        return reply
          .code(400)
          .send({ error: "Selecione um animal pelo Brinco/SISBOV." });
      }
      try {
        registrarVacinacao(
          animalId,
          (b.vacina ?? "").trim() || "Aftosa",
          (b.dose ?? "").trim(),
          (b.data_aplicacao ?? "").trim(),
          (b.lote ?? "").trim(),
          (b.responsavel ?? "").trim(),
          (b.observacao ?? "").trim()
        );
        return reply.code(201).send({ ok: true });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return reply.code(400).send({ error: msg });
      }
    }
  );

  app.post<{ Body: MovimentacaoBody }>(
    "/api/eventos/movimentacao",
    async (request, reply) => {
      const b = request.body ?? {};
      const animalId = Number(b.animal_id);
      if (!Number.isInteger(animalId) || animalId <= 0) {
        return reply
          .code(400)
          .send({ error: "Selecione um animal pelo Brinco/SISBOV." });
      }
      const dataSaida = (b.data_saida ?? "").trim();
      const gta = (b.gta ?? "").trim();
      const motivo = (b.motivo ?? "").trim() || "Transferência";
      const codOrigem = (b.cod_origem ?? "").trim();
      const codDest = (b.cod_destino ?? "").trim();

      if (
        !validarCodigoPropriedade(codOrigem) ||
        !validarCodigoPropriedade(codDest)
      ) {
        return reply
          .code(400)
          .send({ error: "Código SISBOV de origem/destino inválidos." });
      }

      const origem = obterPropriedadePorCodigo(codOrigem);
      const destino = obterPropriedadePorCodigo(codDest);
      if (!origem || !destino) {
        return reply
          .code(400)
          .send({ error: "Origem e/ou destino não cadastrados no sistema." });
      }

      if (!validarGta(gta)) {
        return reply.code(400).send({ error: "GTA inválida." });
      }

      try {
        registrarMovimentacao(
          animalId,
          dataSaida,
          origem.id,
          destino.id,
          gta,
          motivo
        );
        return reply.code(201).send({ ok: true });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return reply.code(400).send({ error: msg });
      }
    }
  );

  app.post<{ Body: PesagemBody }>(
    "/api/eventos/pesagem",
    async (request, reply) => {
      const b = request.body ?? {};
      const animalId = Number(b.animal_id);
      if (!Number.isInteger(animalId) || animalId <= 0) {
        return reply
          .code(400)
          .send({ error: "Selecione um animal pelo Brinco/SISBOV." });
      }
      const dataP = (b.data_pesagem ?? "").trim();
      const pesoBruto = String(b.peso_kg ?? "").trim();
      const pesoNum = pesoBruto === "" ? NaN : Number(pesoBruto);
      if (!Number.isFinite(pesoNum)) {
        return reply
          .code(400)
          .send({ error: "Informe um peso válido (ex.: 278.5)." });
      }
      try {
        registrarPesagem(animalId, dataP, pesoNum);
        return reply.code(201).send({ ok: true });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return reply.code(400).send({ error: msg });
      }
    }
  );
}