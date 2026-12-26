import { useEffect } from "react";
import type { StoreSettings } from "@/lib/store-settings";
import { captureAdClickParams, initFacebookPixel, trackPageViewOnce } from "@/lib/facebook-pixel";

/**
 * Página única, sem rotas: guarda os parâmetros de anúncio ao abrir e
 * dispara o PageView uma vez, só se o Pixel estiver ligado no admin.
 */
export default function FacebookPixel({ settings }: { settings?: StoreSettings }) {
  useEffect(() => {
    captureAdClickParams(window.location.search);
  }, []);

  const enabled = Boolean(settings?.facebookPixelEnabled && settings?.pixelId);
  const pixelId = settings?.pixelId;

  useEffect(() => {
    if (!enabled || !pixelId) return;
    initFacebookPixel(pixelId);
    trackPageViewOnce();
  }, [enabled, pixelId]);

  return null;
}
