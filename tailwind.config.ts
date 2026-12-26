import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

// Só o necessário para a página de links: cores padrão do Tailwind + animate-in do tailwindcss-animate
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: { extend: {} },
  plugins: [animate],
} satisfies Config;
