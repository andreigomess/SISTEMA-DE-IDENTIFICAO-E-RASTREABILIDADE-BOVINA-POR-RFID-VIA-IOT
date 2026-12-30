// Wrapper simples de fetch para todas as chamadas HTTP ao backend.

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const texto = await res.text();
  let data: unknown = null;
  if (texto) {
    try {
      data = JSON.parse(texto);
    } catch {
      data = { error: texto };
    }
  }
  if (!res.ok) {
    const erro =
      typeof data === "object" && data !== null && "error" in data
        ? String((data as { error: unknown }).error)
        : `Erro HTTP ${res.status}`;
    throw new Error(erro);
  }
  return data as T;
}

export function postJson<T>(url: string, body?: unknown): Promise<T> {
  return requestJson<T>(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
}

export function getJson<T>(url: string): Promise<T> {
  return requestJson<T>(url);
}