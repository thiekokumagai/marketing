/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ADMIN_API: string;
  readonly VITE_MINIO_PUBLIC_URL: string;
  readonly VITE_MINIO_BUCKET?: string;
  /** Endereço da loja. Os links que começam com "/" e a logo apontam para ela. Padrão: https://podemais.store */
  readonly VITE_STORE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
