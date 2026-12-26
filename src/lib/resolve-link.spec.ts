import { describe, expect, it } from "vitest";
import { resolveLink } from "./resolve-link";

const STORE = "https://podemais.store";

describe("resolveLink", () => {
  it("caminho com / vai para a loja, na mesma aba", () => {
    expect(resolveLink("/ignite", STORE)).toEqual({ url: "https://podemais.store/ignite", isInternal: true });
    expect(resolveLink("/", STORE)).toEqual({ url: "https://podemais.store/", isInternal: true });
  });

  it("http(s) externo abre em nova aba", () => {
    expect(resolveLink("https://wa.me/5511999999999", STORE)).toEqual({
      url: "https://wa.me/5511999999999",
      isInternal: false,
    });
    expect(resolveLink("http://exemplo.com/x", STORE)?.isInternal).toBe(false);
  });

  it("link para o domínio da loja abre na mesma aba", () => {
    expect(resolveLink("https://podemais.store/categoria/pods", STORE)?.isInternal).toBe(true);
  });

  it("endereço sem protocolo ganha https (como no site da loja)", () => {
    expect(resolveLink("instagram.com/podemais.store", STORE)).toEqual({
      url: "https://instagram.com/podemais.store",
      isInternal: false,
    });
  });

  it("bloqueia esquemas perigosos, //host e vazio", () => {
    for (const bad of ["javascript:alert(1)", " JavaScript:alert(1)", "data:text/html,<b>x</b>", "vbscript:x", "mailto:a@b.com", "//evil.com", "", "   ", undefined, null]) {
      expect(resolveLink(bad as string, STORE)).toBeNull();
    }
  });
});
