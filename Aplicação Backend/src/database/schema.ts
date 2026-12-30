//Reproduz literalmente as 8 tabelas do criar_banco() original
// nenhuma coluna, índice ou constraint alterada.

import type { SqliteDb } from "./connection.js";

// NOTE (refatoração futura): este arquivo preserva exatamente o esquema original do Python.
// Futuras alterações (ex.: desacoplar FK de leituras, adicionar índices ou migrar para
// PostgreSQL/MySQL) devem ser tratadas apenas na etapa dedicada ao banco de dados.
export function criarBanco(db: SqliteDb): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS proprietarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        cpf_cnpj TEXT
    );

    CREATE TABLE IF NOT EXISTS propriedades (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        codigo_sisbov TEXT NOT NULL,
        municipio TEXT,
        uf TEXT,
        proprietario_id INTEGER,
        UNIQUE(codigo_sisbov),
        FOREIGN KEY(proprietario_id) REFERENCES proprietarios(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS animais (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tag_rfid TEXT UNIQUE,
        brinco_sisbov TEXT UNIQUE NOT NULL,
        nome TEXT,
        sexo TEXT CHECK(sexo IN ('M','F')) NOT NULL,
        raca TEXT NOT NULL,
        pelagem TEXT,
        data_nascimento TEXT NOT NULL,
        categoria TEXT,
        propriedade_origem_id INTEGER NOT NULL,
        status TEXT DEFAULT 'ATIVO',
        observacoes TEXT,
        FOREIGN KEY(propriedade_origem_id) REFERENCES propriedades(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS leituras (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tag_rfid TEXT NOT NULL,
        data_hora TEXT NOT NULL,
        raw TEXT,
        FOREIGN KEY(tag_rfid) REFERENCES animais(tag_rfid)
    );

    CREATE TABLE IF NOT EXISTS eventos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        animal_id INTEGER NOT NULL,
        tipo TEXT NOT NULL,
        data_evento TEXT NOT NULL,
        detalhes_json TEXT NOT NULL,
        criado_em TEXT NOT NULL,
        usuario TEXT,
        FOREIGN KEY(animal_id) REFERENCES animais(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS movimentacoes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        animal_id INTEGER NOT NULL,
        data_saida TEXT NOT NULL,
        propriedade_origem_id INTEGER NOT NULL,
        propriedade_destino_id INTEGER NOT NULL,
        gta TEXT NOT NULL,
        motivo TEXT,
        criado_em TEXT NOT NULL,
        FOREIGN KEY(animal_id) REFERENCES animais(id) ON DELETE CASCADE,
        FOREIGN KEY(propriedade_origem_id) REFERENCES propriedades(id) ON DELETE RESTRICT,
        FOREIGN KEY(propriedade_destino_id) REFERENCES propriedades(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS pesagens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        animal_id INTEGER NOT NULL,
        data_pesagem TEXT NOT NULL,
        peso_kg REAL NOT NULL,
        criado_em TEXT NOT NULL,
        FOREIGN KEY(animal_id) REFERENCES animais(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS vacinacoes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        animal_id INTEGER NOT NULL,
        vacina TEXT NOT NULL,
        dose TEXT,
        data_aplicacao TEXT NOT NULL,
        lote TEXT,
        responsavel TEXT,
        observacao TEXT,
        criado_em TEXT NOT NULL,
        FOREIGN KEY(animal_id) REFERENCES animais(id) ON DELETE CASCADE
    );
  `);
}