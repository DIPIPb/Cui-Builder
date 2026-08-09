import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        canvas: "#090d16",
        panel: "#0d1321",
        edge: "#202b42",
        field: "#111b2e",
        accent: "#4f8cff",
        accent2: "#9b83ff",
        good: "#45d39b",
      },
    },
  },
  plugins: [],
};

export default config;
