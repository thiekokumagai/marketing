import { useEffect, useRef, useState } from "react";

const DURACAO = 1000;
/** Momento (0 a 1) em que a mancha já cobre o centro e a logo pode carimbar. */
const HORA_DA_LOGO = 0.68;
const L = 1540;
const A = 868;
/** Caminho da mão de quem picha, em pixels da imagem original. */
const TRACO = [
  [180, 330], [560, 90], [330, 560], [860, 80], [560, 700], [1130, 110], [840, 690], [1330, 230], [1120, 650], [1420, 480],
];

const animacaoLigada = () =>
  typeof window.matchMedia === "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function novoCanvas(largura: number, altura: number) {
  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  return canvas;
}

/** Um "pfff" da lata: miolo cheio, borda macia e pontinhos em volta. */
function criarJato(raio: number, cor: string, miolo: number) {
  const canvas = novoCanvas(raio * 2, raio * 2);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.fillStyle = cor;
  for (let i = 0; i < 260; i++) {
    const angulo = Math.random() * Math.PI * 2;
    const distancia = raio * (0.35 + 0.63 * Math.random() ** 1.6);
    ctx.globalAlpha = 0.35 + Math.random() * 0.65;
    ctx.beginPath();
    ctx.arc(raio + Math.cos(angulo) * distancia, raio + Math.sin(angulo) * distancia, raio * (0.006 + Math.random() * 0.016), 0, Math.PI * 2);
    ctx.fill();
  }
  const luz = ctx.createRadialGradient(raio, raio, 0, raio, raio, raio * 0.72);
  luz.addColorStop(0, cor);
  luz.addColorStop(1, "transparent");
  ctx.globalAlpha = miolo;
  ctx.fillStyle = luz;
  ctx.fillRect(0, 0, raio * 2, raio * 2);
  return canvas;
}

const trechos = TRACO.slice(1).map(([x, y], i) => Math.hypot(x - TRACO[i][0], y - TRACO[i][1]));
const comprimento = trechos.reduce((soma, t) => soma + t, 0);

function pontoDoTraco(parte: number) {
  let resta = Math.min(Math.max(parte, 0), 1) * comprimento;
  let i = 0;
  while (i < trechos.length - 1 && resta > trechos[i]) resta -= trechos[i++];
  const k = resta / trechos[i];
  return [TRACO[i][0] + (TRACO[i + 1][0] - TRACO[i][0]) * k, TRACO[i][1] + (TRACO[i + 1][1] - TRACO[i][1]) * k];
}

interface TintaSprayProps {
  className?: string;
  /** Chamado quando a logo já pode aparecer (na hora, se não houver animação). */
  aoCobrir: () => void;
}

/** Mancha de tinta atrás da logo, pichada na abertura. Só decoração. */
export default function TintaSpray({ className = "", aoCobrir }: TintaSprayProps) {
  const imagemRef = useRef<HTMLImageElement>(null);
  const telaRef = useRef<HTMLCanvasElement>(null);
  const [pintando, setPintando] = useState(animacaoLigada);

  useEffect(() => {
    const imagem = imagemRef.current;
    const tela = telaRef.current;
    const ctx = tela?.getContext("2d");
    const terminar = () => {
      aoCobrir();
      setPintando(false);
    };
    if (!imagem || !tela || !ctx) {
      terminar();
      return;
    }

    let quadro = 0;
    const pintar = () => {
      const nitidez = Math.min(window.devicePixelRatio || 1, 2);
      const largura = Math.max(1, Math.min(L, Math.round(tela.clientWidth * nitidez)));
      const escala = largura / L;
      tela.width = largura;
      tela.height = Math.round(A * escala);

      const mascara = novoCanvas(tela.width, tela.height);
      const m = mascara.getContext("2d");
      if (!m) return terminar();
      const raio = Math.ceil(215 * escala);
      const jatos = [0, 1, 2].map(() => criarJato(raio, "#fff", 0.6));
      const nevoa = criarJato(Math.ceil(raio * 1.15), "#ff0050", 0.3);

      let inicio = 0;
      let pintado = 0;
      let coberto = false;
      const desenhar = (agora: number) => {
        inicio ||= agora;
        const t = Math.min((agora - inicio) / DURACAO, 1);
        const mao = Math.min(t / 0.78, 1);

        // carimba o jato ao longo do caminho, sem buracos mesmo se cair quadro
        for (; pintado <= mao; pintado += 26 / comprimento) {
          const [x, y] = pontoDoTraco(pintado);
          m.drawImage(jatos[Math.floor(Math.random() * 3)], x * escala - raio, y * escala - raio);
        }
        // no fim a tinta escorre e aparecem os respingos soltos
        const escorrido = Math.max(0, (t - 0.6) / 0.4);
        if (escorrido > 0) {
          m.fillStyle = "#fff";
          m.fillRect(0, A * 0.6 * escala, tela.width, A * 0.4 * escala * escorrido);
          m.globalAlpha = escorrido ** 2 * 0.4;
          m.fillRect(0, 0, tela.width, tela.height);
          m.globalAlpha = 1;
        }

        ctx.globalCompositeOperation = "source-over";
        ctx.clearRect(0, 0, tela.width, tela.height);
        ctx.drawImage(mascara, 0, 0);
        ctx.globalCompositeOperation = "source-in";
        ctx.drawImage(imagem, 0, 0, tela.width, tela.height);
        if (mao < 1) {
          const [x, y] = pontoDoTraco(mao);
          ctx.globalCompositeOperation = "source-over";
          ctx.drawImage(nevoa, x * escala - nevoa.width / 2, y * escala - nevoa.height / 2);
        }

        if (!coberto && t >= HORA_DA_LOGO) {
          coberto = true;
          aoCobrir();
        }
        if (t < 1) quadro = requestAnimationFrame(desenhar);
        else setPintando(false);
      };
      quadro = requestAnimationFrame(desenhar);
    };

    if (imagem.complete && imagem.naturalWidth) pintar();
    else {
      imagem.addEventListener("load", pintar, { once: true });
      imagem.addEventListener("error", terminar, { once: true });
    }
    return () => {
      cancelAnimationFrame(quadro);
      imagem.removeEventListener("load", pintar);
      imagem.removeEventListener("error", terminar);
    };
  }, [aoCobrir]);

  return (
    <div className={`pointer-events-none ${className}`} aria-hidden="true">
      <img ref={imagemRef} src="/splash.webp" alt="" width={L} height={A} className={`h-auto w-full ${pintando ? "opacity-0" : ""}`} />
      {pintando && <canvas ref={telaRef} className="absolute inset-0 h-full w-full" />}
    </div>
  );
}
