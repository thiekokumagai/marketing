import { useEffect, useState } from "react";
import { fetchStoreSettings, type StoreSettings } from "@/lib/store-settings";

/**
 * Uma única chamada a GET /store/settings ao abrir a página.
 * Se falhar, a página segue com os valores padrão (igual ao site da loja hoje).
 */
export function useStoreSettings() {
  const [data, setData] = useState<StoreSettings | undefined>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetchStoreSettings(controller.signal)
      .then(setData)
      .catch((error) => {
        if (!controller.signal.aborted) console.warn("Erro ao carregar configurações da loja:", error);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, []);

  return { data, isLoading };
}
