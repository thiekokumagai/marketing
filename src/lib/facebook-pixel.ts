/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    fbq?: any;
    _fbq?: any;
  }
}

let pixelInitialized = false;

/** Carrega o script da Meta e inicia o Pixel (uma vez só). */
export function initFacebookPixel(pixelId: string) {
  if (!pixelId || pixelInitialized) return;

  (function (f: any, b: Document, e: string, v: string) {
    if (f.fbq) return;
    const n: any = (f.fbq = function (...args: unknown[]) {
      if (n.callMethod) n.callMethod(...args);
      else n.queue.push(args);
    });
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    const t = b.createElement(e) as HTMLScriptElement;
    t.async = true;
    t.src = v;
    const s = b.getElementsByTagName(e)[0];
    s?.parentNode?.insertBefore(t, s);
  })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

  window.fbq("init", pixelId);
  pixelInitialized = true;
}

export function trackEvent(eventName: string, data?: Record<string, unknown>) {
  if (pixelInitialized && window.fbq) window.fbq("track", eventName, data);
}

let pageViewSent = false;

/** PageView uma única vez por carregamento (a página não tem rotas). */
export function trackPageViewOnce() {
  if (pageViewSent || !pixelInitialized) return;
  pageViewSent = true;
  trackEvent("PageView");
}

export function trackCustomEvent(eventName: string, data?: Record<string, unknown>) {
  if (pixelInitialized && window.fbq) window.fbq("trackCustom", eventName, data);
}

/**
 * Guarda os parâmetros de anúncio da URL (?fbclid=...&utm_campaign=...), como o site da loja faz.
 * Obs.: o localStorage é por domínio; num domínio diferente da loja, a loja não enxerga esse dado.
 */
export function captureAdClickParams(search: string) {
  try {
    const params = new URLSearchParams(search);
    const fbclid = params.get("fbclid");
    const utmSource = params.get("utm_source");
    const utmCampaign = params.get("utm_campaign");
    if (!fbclid && !utmSource && !utmCampaign) return;
    localStorage.setItem(
      "podemais-ad-click-data",
      JSON.stringify({
        fbclid: fbclid || undefined,
        utmSource: utmSource || undefined,
        utmCampaign: utmCampaign || undefined,
        timestamp: Date.now(),
      }),
    );
  } catch {
    // ambiente sem localStorage (modo privado antigo): ignora
  }
}

/** Só para os testes. */
export function resetPixelForTests() {
  pixelInitialized = false;
  pageViewSent = false;
}
