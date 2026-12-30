// Equivalente de registrar_pesagem.

import { getDb } from "../connection.js";
import { formatLocalDateTime } from "../../domain/validators.js";
import { adicionarEvento } from "./evento.js";

export function registrarPesagem(
  animalId: number,
  dataPesagem: string,
  pesoKg: number
): void {
  const db = getDb();
  const criadoEm = formatLocalDateTime();
  // NOTE (refatoração futura): agrupar com adicionarEvento em transação.
  db.prepare(`
    INSERT INTO pesagens (animal_id, data_pesagem, peso_kg, criado_em)
    VALUES (?, ?, ?, ?)
  `).run(animalId, dataPesagem, pesoKg, criadoEm);

  adicionarEvento(animalId, "PESAGEM", dataPesagem, { peso_kg: pesoKg });
}