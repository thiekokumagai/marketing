import { useCallback, useEffect, useState, type CSSProperties } from "react";
import type { StoreSettings } from "@/lib/store-settings";
import TintaSpray from "@/components/TintaSpray";
import { useStoreFavicon } from "@/hooks/useStoreFavicon";
import { trackCustomEvent } from "@/lib/facebook-pixel";
import { resolveLink } from "@/lib/resolve-link";

interface LinksPageProps {
  settings?: StoreSettings;
  isLoading: boolean;
}

/** Inclinação e cor da sombra de cada banner, para parecerem colados à mão no muro. */
const GIROS = ["-1deg", "0.8deg", "0.8deg", "-1deg", "-0.8deg", "1deg"];
const CORES = ["#ff0050", "#00c8ff", "#ffd60a", "#5dff2b", "#ff7a00", "#8b2bff"];
const estiloCartaz = (idx: number) =>
  ({
    "--giro": GIROS[idx % GIROS.length],
    "--cor": CORES[idx % CORES.length],
    "--atraso": `${Math.min(idx, 6) * 80}ms`,
  }) as CSSProperties;

/** Página de links da Pode Mais. Visual de muro grafitado; os banners vêm do admin. */
export default function LinksPage({ settings, isLoading }: LinksPageProps) {
  useEffect(() => {
    document.title = settings?.storeName ? `Links | ${settings.storeName}` : "Links | Pode Mais";
  }, [settings?.storeName]);

  useStoreFavicon(settings?.faviconUrl);

  // a logo só "carimba" depois de baixar e de o spray cobrir o muro atrás dela
  const [logoBaixada, setLogoBaixada] = useState(false);
  const [muroPintado, setMuroPintado] = useState(false);
  const aoCobrir = useCallback(() => setMuroPintado(true), []);
  const logoSrc = settings?.whiteLogoUrl || settings?.logoUrl;

  const links = (settings?.marketingLinks ?? [])
    .filter((link) => link.isActive)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="muro relative flex min-h-screen flex-col items-center overflow-hidden px-4 pb-12 text-white sm:px-6">
      <header className="relative z-20 flex w-full flex-col items-center">
        <h1 className="sr-only">Pode Mais: links oficiais</h1>
        {/* Tinta pichada atrás da logo (só decoração) */}
        <TintaSpray
          aoCobrir={aoCobrir}
          className="absolute left-1/2 top-0 w-[118vw] max-w-none -translate-x-1/2 sm:w-[40rem]"
        />
        {/* Logo (sem link) */}
        <div className="relative mt-[20vw] flex w-[58vw] items-center justify-center sm:mt-[6.6rem] sm:w-80">
          {isLoading ? (
            <div className={`aspect-[2.6] w-full rounded-2xl ${muroPintado ? "animate-pulse bg-white/10" : ""}`} />
          ) : logoSrc ? (
            <img
              src={logoSrc}
              alt="Logo"
              className={`h-auto w-full object-contain ${logoBaixada && muroPintado ? "carimbo" : "opacity-0"}`}
              loading="eager"
              onLoad={() => setLogoBaixada(true)}
            />
          ) : (
            <div className={`${muroPintado ? "carimbo" : "opacity-0"} -rotate-3 font-graffiti text-6xl tracking-wide`}>
              PODE <span className="text-[#ff0050]">MAIS</span>
            </div>
          )}
        </div>
      </header>

      <main className="relative z-10 mt-[20vw] w-full max-w-lg sm:mt-32 lg:max-w-6xl">
        {/* Banners cadastrados no admin (Página de Links) */}
        <div className="grid w-full grid-cols-1 gap-7 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-10">
          {isLoading ? (
            [0, 1, 2, 3].map((idx) => (
              <div key={idx} className="cartaz aspect-[54/25] animate-pulse rounded-xl bg-black/50" style={estiloCartaz(idx)} />
            ))
          ) : (
            links.map((link, idx) => {
              const resolved = resolveLink(link.url);
              const image = (
                <img
                  src={link.imageUrl}
                  alt={link.title || `Banner ${idx + 1}`}
                  className="aspect-[54/25] h-auto w-full object-contain"
                  loading={idx < 4 ? "eager" : "lazy"}
                  decoding="async"
                />
              );

              // URL vazia ou bloqueada (ex.: javascript:): mostra o banner sem link
              if (!resolved) {
                return (
                  <div key={link.id || idx} className="cartaz" style={estiloCartaz(idx)} data-testid="banner-sem-link">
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
                  className="cartaz"
                  style={estiloCartaz(idx)}
                >
                  {image}
                </a>
              );
            })
          )}
        </div>
      </main>

      <footer className="relative z-10 mt-12">
        <span className="flex h-14 w-14 shrink-0 -rotate-12 items-center justify-center rounded-full border-[3px] border-[#ff0050] bg-[#ff0050] font-graffiti text-2xl text-white">
          +18
        </span>
      </footer>
    </div>
  );
}
