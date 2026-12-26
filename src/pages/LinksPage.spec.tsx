import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import App from "@/App";
import LinksPage from "./LinksPage";
import { mapStoreSettings } from "@/lib/store-settings";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const settings = mapStoreSettings({
  storeName: "Pode Mais",
  instagram: "@podemais.store",
  logoUrl: "https://cdn.exemplo/logo.png",
  marketingLinks: [
    { id: "b", title: "Segundo", imageUrl: "https://cdn.exemplo/b.png", url: "https://wa.me/55", isActive: true, order: 2 },
    { id: "a", title: "Primeiro", imageUrl: "https://cdn.exemplo/a.png", url: "/ignite", isActive: true, order: 1 },
    { id: "c", title: "Inativo", imageUrl: "https://cdn.exemplo/c.png", url: "/x", isActive: false, order: 0 },
    { id: "d", title: "Perigoso", imageUrl: "https://cdn.exemplo/d.png", url: "javascript:alert(1)", isActive: true, order: 3 },
  ],
});

describe("LinksPage", () => {
  it("mostra só os ativos, na ordem, e não monta link perigoso", () => {
    render(<LinksPage settings={settings} isLoading={false} />);
    const banners = screen.getAllByRole("img").filter((img) => img.getAttribute("alt") !== "Logo");
    expect(banners.map((img) => img.getAttribute("alt"))).toEqual(["Primeiro", "Segundo", "Perigoso"]);

    expect(screen.getByAltText("Primeiro").closest("a")?.getAttribute("href")).toBe("https://podemais.store/ignite");
    expect(screen.getByAltText("Primeiro").closest("a")?.getAttribute("target")).toBe("_self");
    expect(screen.getByAltText("Segundo").closest("a")?.getAttribute("target")).toBe("_blank");
    expect(screen.getByAltText("Perigoso").closest("a")).toBeNull();
    expect(screen.queryByText(/@podemais/)).toBeNull(); // sem rede social na página
    expect(document.title).toBe("Links | Pode Mais");
  });

  it("monta as imagens pelo MinIO e chama só /store/settings", async () => {
    vi.stubEnv("VITE_ADMIN_API", "http://api.teste/api");
    vi.stubEnv("VITE_MINIO_PUBLIC_URL", "http://minio.teste");
    vi.stubEnv("VITE_MINIO_BUCKET", "bucket");
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        storeName: "Pode Mais",
        whiteLogoUrl: "settings/logo-branca.png",
        marketingLinks: [{ id: "1", title: "Banner", imageUrl: "banner.png", url: "/", isActive: true, order: 1 }],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);
    await waitFor(() => expect(screen.getByAltText("Banner")).toBeTruthy());
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("http://api.teste/api/store/settings");
    expect(screen.getByAltText("Banner").getAttribute("src")).toBe("http://minio.teste/bucket/settings/banner.png");
    expect(screen.getByAltText("Logo").getAttribute("src")).toBe("http://minio.teste/bucket/settings/logo-branca.png");
    vi.unstubAllEnvs();
  });
});
