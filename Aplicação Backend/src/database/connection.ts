// Gerencia a conexão SQLite preservando o comportamento do Python 
// (PRAGMA foreign_keys = ON, sem ativar WAL nem alterar o arquivo de banco).

import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { env } from "../config/env.js";

export type SqliteDb = Database.Database;

let instance: SqliteDb | null = null;

export function getDb(): SqliteDb {
  if (instance) return instance;

  const dbPath = path.resolve(env.dbName);
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = new Database(dbPath);
  // Mantido idêntico ao Python: apenas foreign_keys = ON, sem alterar journal_mode.
  db.pragma("foreign_keys = ON");
  instance = db;
  return db;
}

export function closeDb(): void {
  if (instance) {
    instance.close();
    instance = null;
  }
}