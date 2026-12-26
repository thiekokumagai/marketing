# Pode Mais · Página de links

Página de links da Pode Mais (antes em `/links` no site da loja), como projeto próprio e leve:
Vite + React 18 + TypeScript + Tailwind 3. Faz só uma chamada, `GET {VITE_ADMIN_API}/store/settings`,
e mostra os banners cadastrados no admin em **Página de Links**. Não carrega produtos nem carrinho.

## Rodar no computador

```bash
cp .env-example .env   # preencha os valores (não versionar o .env)
npm install
npm run dev            # http://localhost:8090
npm test
```

## Variáveis

| Nome | Para quê |
|---|---|
| `VITE_ADMIN_API` | API da Pode Mais, terminando em `/api` |
| `VITE_MINIO_PUBLIC_URL` | MinIO público com as imagens das configurações |
| `VITE_MINIO_BUCKET` | Bucket das imagens (padrão `podemaismidia`) |
| `VITE_STORE_URL` | Opcional. Loja para links que começam com `/` e para a logo (padrão `https://podemais.store`) |

As variáveis `VITE_*` entram no build: mudou alguma, gere o build de novo.

## Publicar (Railway)

1. Novo serviço apontando para o repositório `marketing`.
2. Em Variables, cadastre as variáveis acima.
3. Build command: `npm run build` · Start command: `npm start` (serve o `dist/` com `server.mjs`, na porta `PORT`).
4. Em Settings › Networking, gere um domínio ou ligue um domínio próprio (ex.: `links.podemais.store`) e crie o CNAME no DNS.
5. Atualize `og:url` no `index.html` para o domínio final.

## Segurança dos links

Só viram link as URLs com `http://`, `https://` ou que começam com `/` (vão para a loja).
Endereços sem protocolo (`wa.me/...`) ganham `https://`. Outros esquemas (`javascript:`, `data:`...) e `//host` são ignorados:
o banner aparece sem link.
