// Reproduz o formato de exportação CSV do Python 
// (delimiter=";", UTF-8 e mesmas 12 colunas).

import type { AnimalListagemRow } from "../database/repositories/animal.js";

const HEADER = [
  "id",
  "tag_rfid",
  "brinco_sisbov",
  "nome",
  "sexo",
  "raca",
  "pelagem",
  "data_nascimento",
  "categoria",
  "propriedade",
  "codigo_sisbov",
  "status",
];

function escaparCampoCsv(valor: unknown): string {
  const texto = valor === null || valor === undefined ? "" : String(valor);
  if (
    texto.includes(";") ||
    texto.includes('"') ||
    texto.includes("\n") ||
    texto.includes("\r")
  ) {
    return `"${texto.replaceAll('"', '""')}"`;
  }
  return texto;
}

// NOTE (refatoração futura): avaliar inclusão de BOM UTF-8 e mitigação contra Formula Injection.
export function gerarCsvAnimais(rows: AnimalListagemRow[]): string {
  const linhas: string[] = [HEADER.join(";")];
  for (const r of rows) {
    linhas.push(
      [
        r.id,
        r.tag_rfid,
        r.brinco_sisbov,
        r.nome,
        r.sexo,
        r.raca,
        r.pelagem,
        r.data_nascimento,
        r.categoria,
        r.propriedade,
        r.codigo_sisbov,
        r.status,
      ]
        .map(escaparCampoCsv)
        .join(";")
    );
  }
  return linhas.join("\r\n") + "\r\n";
}