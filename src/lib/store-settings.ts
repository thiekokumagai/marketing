/** Só os campos de GET /store/settings que a página de links usa. */
export interface MarketingLink {
  id: string;
  title: string;
  imageUrl: string;
  url: string;
  isActive: boolean;
  order: number;
}

export interface StoreSettings {
  storeName: string;
  logoUrl?: string;
  whiteLogoUrl?: string;
  faviconUrl?: string;
  instagram?: string;
  pixelId?: string;
  facebookPixelEnabled?: boolean;
  marketingLinks: MarketingLink[];
}

/** Mesmo cálculo do site da loja: caminho salvo no admin → URL pública no MinIO. */
export function buildSettingsImageUrl(path?: string | null): string {
  if (!path) return "";
  if (path.startsWith("http")) return path;

  const base = `${import.meta.env.VITE_MINIO_PUBLIC_URL}/${import.meta.env.VITE_MINIO_BUCKET || "podemaismidia"}`;
  // Se o caminho já vem com "settings/", não repete a pasta
  return path.startsWith("settings/") ? `${base}/${path}` : `${base}/settings/${path}`;
}

type RawSettings = Partial<Omit<StoreSettings, "marketingLinks">> & {
  marketingLinks?: Partial<MarketingLink>[] | null;
};

/** Pega da resposta só o que a página precisa e monta as URLs das imagens. */
export function mapStoreSettings(data: RawSettings): StoreSettings {
  return {
    storeName: data.storeName ?? "",
    logoUrl: buildSettingsImageUrl(data.logoUrl),
    whiteLogoUrl: buildSettingsImageUrl(data.whiteLogoUrl),
    faviconUrl: buildSettingsImageUrl(data.faviconUrl),
    instagram: data.instagram,
    pixelId: data.pixelId,
    facebookPixelEnabled: data.facebookPixelEnabled,
    marketingLinks: (Array.isArray(data.marketingLinks) ? data.marketingLinks : []).map((link) => ({
      id: link.id ?? "",
      title: link.title ?? "",
      url: link.url ?? "",
      isActive: Boolean(link.isActive),
      order: Number(link.order) || 0,
      imageUrl: buildSettingsImageUrl(link.imageUrl),
    })),
  };
}

export async function fetchStoreSettings(signal?: AbortSignal): Promise<StoreSettings> {
  const response = await fetch(`${import.meta.env.VITE_ADMIN_API}/store/settings`, { signal });
  if (!response.ok) throw new Error("Failed to fetch store settings");
  return mapStoreSettings(await response.json());
}
