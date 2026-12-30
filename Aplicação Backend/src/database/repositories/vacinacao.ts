// Equivalente de registrar_vacinacao.

import { getDb } from "../connection.js";
import { formatLocalDateTime } from "../../domain/validators.js";
import { adicionarEvento } from "./evento.js";

export function registrarVacinacao(
  animalId: number,
  vacina: string,
  dose: string,
  dataAplicacao: string,
  lote: string,
  responsavel: string,
  observacao: string
): void {
  const db = getDb();
  const criadoEm = formatLocalDateTime();
  // NOTE (refatoração futura): agrupar com adicionarEvento em transação.
  db.prepare(`
    INSERT INTO vacinacoes (
      animal_id, vacina, dose, data_aplicacao, lote, responsavel, observacao, criado_em
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    animalId,
    vacina,
    dose,
    dataAplicacao,
    lote,
    responsavel,
    observacao,
    criadoEm
  );

  adicionarEvento(animalId, "VACINACAO", dataAplicacao, {
    vacina,
    dose,
    lote,
    responsavel,
    obs: observacao,
  });
}