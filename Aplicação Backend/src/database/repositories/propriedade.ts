// Operações de leitura e inserção na tabela propriedades.

import { getDb } from "../connection.js";
import { validarCodigoPropriedade } from "../../domain/validators.js";

export interface PropriedadeResumo {
  id: number;
  nome: string;
  codigo_sisbov: string;
  municipio: string | null;
  uf: string | null;
}

export interface PropriedadeDetalhe {
  nome: string;
  codigo_sisbov: string;
  municipio: string | null;
  uf: string | null;
}

export function inserirPropriedade(
  nome: string,
  codigoSisbov: string,
  municipio: string | null,
  uf: string,
  proprietarioId: number | null = null
): number {
  if (!validarCodigoPropriedade(codigoSisbov)) {
    throw new Error("Código da propriedade inválido.");
  }
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO propriedades (nome, codigo_sisbov, municipio, uf, proprietario_id)
    VALUES (?, ?, ?, ?, ?)
  `);
  const info = stmt.run(
    nome,
    codigoSisbov,
    municipio ?? null,
    uf,
    proprietarioId ?? null
  );
  return Number(info.lastInsertRowid);
}

export function listarPropriedades(): PropriedadeResumo[] {
  const db = getDb();
  return db
    .prepare(
      "SELECT id, nome, codigo_sisbov, municipio, uf FROM propriedades ORDER BY nome"
    )
    .all() as PropriedadeResumo[];
}

export function obterPropriedadePorCodigo(
  codigo: string
): { id: number; nome: string } | undefined {
  const db = getDb();
  return db
    .prepare("SELECT id, nome FROM propriedades WHERE codigo_sisbov = ?")
    .get(codigo) as { id: number; nome: string } | undefined;
}

export function obterPropriedadePorId(
  id: number
): PropriedadeDetalhe | undefined {
  const db = getDb();
  return db
    .prepare(
      "SELECT nome, codigo_sisbov, municipio, uf FROM propriedades WHERE id = ?"
    )
    .get(id) as PropriedadeDetalhe | undefined;
}