// Reúne as regras de validação, cálculo de idade, formatação de data local 
// e normalização de tag RFID.

export function validarBrincoSisbov(valor: string): boolean {
  return /^\d{15}$/.test(valor);
}

export function validarCodigoPropriedade(valor: string): boolean {
  return Boolean(valor) && /^[A-Za-z0-9]{6,12}$/.test(valor); // TODO (norma)
}

export function validarGta(valor: string): boolean {
  // TODO (norma)
  return (
    Boolean(valor) &&
    /^[A-Za-z0-9]+$/.test(valor.replaceAll("-", "")) &&
    valor.length >= 8 &&
    valor.length <= 20
  );
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function formatLocalDate(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function formatLocalDateTime(d: Date = new Date()): string {
  return (
    `${formatLocalDate(d)} ` +
    `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`
  );
}

export function calcularIdadeTexto(dataNascimento: string): string {
  const partes = dataNascimento.split("-").map(Number);
  if (partes.length !== 3 || partes.some((n) => Number.isNaN(n))) {
    throw new Error(`Data de nascimento inválida: ${dataNascimento}`);
  }
  const [nascAno, nascMes, nascDia] = partes;
  const hoje = new Date();
  const hojeAno = hoje.getFullYear();
  const hojeMes = hoje.getMonth() + 1;
  const hojeDia = hoje.getDate();

  const anos =
    hojeAno -
    nascAno -
    (hojeMes < nascMes || (hojeMes === nascMes && hojeDia < nascDia) ? 1 : 0);

  // NOTE (refatoração futura): cálculo preservado idêntico ao Python (não ajusta
  // mês quando hojeDia < nascDia).
  const mesesTotal = (hojeAno - nascAno) * 12 + (hojeMes - nascMes);
  const meses = ((mesesTotal % 12) + 12) % 12;
  return `${anos} anos e ${meses} meses`;
}

export function normalizarTag(epc: string): string {
  const tag = epc.trim();
  if (tag.toLowerCase().startsWith("0x")) {
    return "0x" + tag.slice(2).toUpperCase();
  }
  return tag.toUpperCase();
}