// Equivalente de registrar_movimentacao.

import { getDb } from "../connection.js";
import { formatLocalDateTime, validarGta } from "../../domain/validators.js";
import { adicionarEvento } from "./evento.js";

export function registrarMovimentacao(
  animalId: number,
  dataSaida: string,
  propOrigemId: number,
  propDestinoId: number,
  gta: string,
  motivo: string
): void {
  if (!validarGta(gta)) {
    throw new Error("GTA inválida.");
  }
  const db = getDb();
  const criadoEm = formatLocalDateTime();
  // NOTE (refatoração futura): agrupar com adicionarEvento em transação.
  db.prepare(`
    INSERT INTO movimentacoes (
      animal_id, data_saida, propriedade_origem_id, propriedade_destino_id, gta, motivo, criado_em
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    animalId,
    dataSaida,
    propOrigemId,
    propDestinoId,
    gta,
    motivo,
    criadoEm
  );

  adicionarEvento(animalId, "MOVIMENTACAO", dataSaida, {
    gta,
    motivo,
    origem_id: propOrigemId,
    destino_id: propDestinoId,
  });
}