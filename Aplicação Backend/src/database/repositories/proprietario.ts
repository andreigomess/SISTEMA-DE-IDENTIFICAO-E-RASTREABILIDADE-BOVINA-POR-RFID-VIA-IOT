// Equivalente de inserir_proprietario 
// (preservado para manter paridade com o código original).

import { getDb } from "../connection.js";

export function inserirProprietario(
  nome: string,
  cpfCnpj: string | null = null
): number {
  const db = getDb();
  const stmt = db.prepare(
    "INSERT INTO proprietarios (nome, cpf_cnpj) VALUES (?, ?)"
  );
  const info = stmt.run(nome, cpfCnpj ?? null);
  return Number(info.lastInsertRowid);
}