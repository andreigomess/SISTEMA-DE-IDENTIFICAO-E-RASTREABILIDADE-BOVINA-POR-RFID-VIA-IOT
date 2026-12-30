// Equivalente de registrar_leitura.

import { getDb } from "../connection.js";
import { formatLocalDateTime } from "../../domain/validators.js";

export function registrarLeitura(tagRfid: string, raw = ""): string {
  const db = getDb();
  const dataHora = formatLocalDateTime();
  // Mantém a FK original do Python: pode lançar erro se tag_rfid não existir em animais.
  db.prepare(
    "INSERT INTO leituras (tag_rfid, data_hora, raw) VALUES (?, ?, ?)"
  ).run(tagRfid, dataHora, raw);
  return dataHora;
}