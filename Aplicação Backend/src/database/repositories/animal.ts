// Operações de leitura e cadastro na tabela animais.

import { getDb } from "../connection.js";
import { validarBrincoSisbov } from "../../domain/validators.js";

export interface AnimalRow {
  id: number;
  tag_rfid: string | null;
  brinco_sisbov: string;
  nome: string | null;
  sexo: "M" | "F";
  raca: string;
  pelagem: string | null;
  data_nascimento: string;
  categoria: string | null;
  propriedade_origem_id: number;
  status: string;
  observacoes: string | null;
}

export interface AnimalListagemRow {
  id: number;
  tag_rfid: string | null;
  brinco_sisbov: string;
  nome: string | null;
  sexo: "M" | "F";
  raca: string;
  pelagem: string | null;
  data_nascimento: string;
  categoria: string | null;
  propriedade: string;
  codigo_sisbov: string;
  status: string;
}

export interface InserirAnimalInput {
  tag_rfid: string | null;
  brinco_sisbov: string;
  nome: string | null;
  sexo: string;
  raca: string;
  pelagem: string | null;
  data_nascimento: string;
  categoria: string | null;
  propriedade_origem_id: number;
  observacoes: string | null;
}

export function inserirAnimal(input: InserirAnimalInput): number {
  if (!validarBrincoSisbov(input.brinco_sisbov)) {
    throw new Error("Brinco/SISBOV inválido. Deve conter 15 dígitos.");
  }
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO animais (
      tag_rfid, brinco_sisbov, nome, sexo, raca, pelagem,
      data_nascimento, categoria, propriedade_origem_id, observacoes
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const info = stmt.run(
    input.tag_rfid || null,
    input.brinco_sisbov,
    input.nome || null,
    input.sexo,
    input.raca,
    input.pelagem || null,
    input.data_nascimento,
    input.categoria || null,
    input.propriedade_origem_id,
    input.observacoes || null
  );
  return Number(info.lastInsertRowid);
}

export function obterAnimalPorTag(tag: string): AnimalRow | undefined {
  const db = getDb();
  return db
    .prepare(`
      SELECT id, tag_rfid, brinco_sisbov, nome, sexo, raca, pelagem,
             data_nascimento, categoria, propriedade_origem_id, status, observacoes
      FROM animais WHERE tag_rfid = ?
    `)
    .get(tag) as AnimalRow | undefined;
}

export function obterAnimalPorBrinco(brinco: string): AnimalRow | undefined {
  const db = getDb();
  return db
    .prepare(`
      SELECT id, tag_rfid, brinco_sisbov, nome, sexo, raca, pelagem,
             data_nascimento, categoria, propriedade_origem_id, status, observacoes
      FROM animais WHERE brinco_sisbov = ?
    `)
    .get(brinco) as AnimalRow | undefined;
}

export function listarAnimais(): AnimalListagemRow[] {
  const db = getDb();
  return db
    .prepare(`
      SELECT a.id, a.tag_rfid, a.brinco_sisbov, a.nome, a.sexo, a.raca, a.pelagem,
             a.data_nascimento, a.categoria, p.nome AS propriedade, p.codigo_sisbov, a.status
      FROM animais a
      JOIN propriedades p ON p.id = a.propriedade_origem_id
      ORDER BY a.brinco_sisbov
    `)
    .all() as AnimalListagemRow[];
}