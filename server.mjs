// Servidor estático mínimo para produção (Railway): serve o dist/ e devolve index.html para qualquer caminho.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const PORT = Number(process.env.PORT) || 3000;
const DIST = join(fileURLToPath(new URL(".", import.meta.url)), "dist");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

async function resolveFile(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const target = normalize(join(DIST, decoded));
  // Impede sair da pasta dist (../)
  if (target !== DIST && !target.startsWith(DIST + sep)) return null;
  try {
    const info = await stat(target);
    if (info.isFile()) return target;
  } catch {
    // não existe: cai no index.html
  }
  return null;
}

createServer(async (req, res) => {
  try {
    const file = (await resolveFile(req.url || "/")) || join(DIST, "index.html");
    const body = await readFile(file);
    const isAsset = file.includes(`${sep}assets${sep}`);
    res.writeHead(200, {
      "Content-Type": TYPES[extname(file)] || "application/octet-stream",
      "Cache-Control": isAsset ? "public, max-age=31536000, immutable" : "no-cache",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    });
    res.end(body);
  } catch {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Erro interno");
  }
}).listen(PORT, () => console.log(`Página de links em http://localhost:${PORT}`));
