import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--background-rgb) / <alpha-value>)",
        foreground: "rgb(var(--foreground-rgb) / <alpha-value>)",
        accent: "rgb(var(--accent-rgb) / <alpha-value>)",
        accentFg: "rgb(var(--accent-fg-rgb) / <alpha-value>)",
        cardBg: "rgb(var(--card-bg-rgb) / <alpha-value>)",
        cardElevated: "rgb(var(--card-elevated-rgb) / <alpha-value>)",
        borderDark: "rgb(var(--border-dark-rgb) / <alpha-value>)",
        mutedGray: "rgb(var(--muted-gray-rgb) / <alpha-value>)",
      },
      fontFamily: {
        syne: ["Outfit", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
