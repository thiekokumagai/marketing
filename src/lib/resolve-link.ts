export const STORE_URL = (import.meta.env.VITE_STORE_URL || "https://podemais.store").replace(/\/+$/, "");

export interface ResolvedLink {
  url: string;
  /** true: abre na mesma aba (loja). false: abre em nova aba. */
  isInternal: boolean;
}

const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i;

/**
 * Converte a URL cadastrada no admin num link seguro.
 * - "/caminho" → página da loja (a página de links fica em outro domínio).
 * - "http://" ou "https://" → como está; se for o domínio da loja, abre na mesma aba.
 * - Endereço sem protocolo ("wa.me/55...") → ganha "https://", como no site da loja hoje.
 * - Qualquer outro esquema (javascript:, data:, mailto:...) ou "//host" → null (link não é montado).
 */
export function resolveLink(rawUrl?: string | null, storeUrl: string = STORE_URL): ResolvedLink | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;

  let candidate: string;
  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//")) return null; // "//host" iria para outro site sem protocolo explícito
    candidate = `${storeUrl}${trimmed}`;
  } else if (/^https?:\/\//i.test(trimmed)) {
    candidate = trimmed;
  } else if (HAS_SCHEME.test(trimmed) && !/^[^/:]+:\d+(\/|$)/.test(trimmed)) {
    return null;
  } else {
    candidate = `https://${trimmed}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;

  let storeHost = "";
  try {
    storeHost = new URL(storeUrl).host;
  } catch {
    // storeUrl inválida: trata tudo como externo
  }
  return { url: parsed.href, isInternal: storeHost !== "" && parsed.host === storeHost };
}
