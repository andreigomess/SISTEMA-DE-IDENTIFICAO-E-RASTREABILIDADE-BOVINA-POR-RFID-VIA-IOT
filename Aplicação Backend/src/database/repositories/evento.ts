// Equivalente de adicionar_evento.

import { getDb } from "../connection.js";
import { formatLocalDateTime } from "../../domain/validators.js";

export function adicionarEvento(
  animalId: number,
  tipo: string,
  dataEvento: string,
  detalhesObj: Record<string, unknown>,
  usuario: string | null = null
): void {
  const db = getDb();
  const criadoEm = formatLocalDateTime();
  db.prepare(`
    INSERT INTO eventos (animal_id, tipo, data_evento, detalhes_json, criado_em, usuario)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    animalId,
    tipo,
    dataEvento,
    JSON.stringify(detalhesObj),
    criadoEm,
    usuario ?? null
  );
}