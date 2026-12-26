import { useEffect } from "react";
import type { StoreSettings } from "@/lib/store-settings";
import { useStoreFavicon } from "@/hooks/useStoreFavicon";
import { trackCustomEvent } from "@/lib/facebook-pixel";
import { resolveLink, STORE_URL } from "@/lib/resolve-link";

interface LinksPageProps {
  settings?: StoreSettings;
  isLoading: boolean;
}

const bannerClass =
  "w-full transition-transform hover:scale-[1.02] active:scale-[0.98] block relative min-h-[100px] bg-zinc-900/50 rounded-xl overflow-hidden shadow-md";

/** Página de links da Pode Mais. Visual e comportamento iguais ao /links do site da loja. */
export default function LinksPage({ settings, isLoading }: LinksPageProps) {
  useEffect(() => {
    document.title = settings?.storeName ? `Links | ${settings.storeName}` : "Links | Pode Mais";
  }, [settings?.storeName]);

  useStoreFavicon(settings?.faviconUrl);

  const instagramHandle = settings?.instagram ? settings.instagram.replace("@", "") : "podemais.store";
  const logoSrc = settings?.whiteLogoUrl || settings?.logoUrl;

  const links = (settings?.marketingLinks ?? [])
    .filter((link) => link.isActive)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center py-12 px-4 sm:px-6 relative overflow-hidden font-sans">
      {/* Brilhos de fundo */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-[400px] bg-red-600/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-orange-500/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="relative z-10 w-full max-w-md flex flex-col items-center animate-in fade-in slide-in-from-bottom-8 duration-700">
        {/* Logo: leva para a loja */}
        <a
          href={`${STORE_URL}/`}
          className="mb-5 flex-shrink-0 flex items-center justify-center rounded-2xl overflow-hidden shadow-lg transition-transform hover:scale-105"
          title="Ir para a loja"
        >
          {isLoading ? (
            <div className="w-24 h-24 animate-pulse bg-zinc-800 rounded-2xl" />
          ) : logoSrc ? (
            <img src={logoSrc} alt="Logo" className="w-full h-full object-cover max-h-24" loading="eager" />
          ) : (
            <div className="w-24 h-24 flex items-center justify-center font-bold text-3xl bg-gradient-to-tr from-red-600 to-orange-500 text-white rounded-2xl">
              PM
            </div>
          )}
        </a>

        <a
          href={`https://instagram.com/${encodeURIComponent(instagramHandle)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-2xl font-bold tracking-tight mb-2 text-center text-white min-h-[32px] hover:text-red-400 transition-colors"
        >
          
        </a>
        
        {/* Banners cadastrados no admin (Página de Links) */}
        <div className="w-full flex flex-col gap-4 mb-8">
          {isLoading ? (
            <>
              <div className="w-full h-[120px] sm:h-[150px] bg-zinc-800/50 animate-pulse rounded-xl" />
              <div className="w-full h-[120px] sm:h-[150px] bg-zinc-800/50 animate-pulse rounded-xl" />
            </>
          ) : (
            links.map((link, idx) => {
              const resolved = resolveLink(link.url);
              const image = (
                <img
                  src={link.imageUrl}
                  alt={link.title || `Banner ${idx + 1}`}
                  className="w-full h-auto object-contain"
                  loading={idx === 0 ? "eager" : "lazy"}
                  decoding="async"
                />
              );

              // URL vazia ou bloqueada (ex.: javascript:): mostra o banner sem link
              if (!resolved) {
                return (
                  <div key={link.id || idx} className={bannerClass} data-testid="banner-sem-link">
                    {image}
                  </div>
                );
              }

              return (
                <a
                  key={link.id || idx}
                  href={resolved.url}
                  target={resolved.isInternal ? "_self" : "_blank"}
                  rel={resolved.isInternal ? undefined : "noopener noreferrer"}
                  onClick={() => trackCustomEvent("Categoria", { content_name: link.title || "Banner", link: resolved.url })}
                  className={`${bannerClass} cursor-pointer`}
                >
                  {image}
                </a>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
