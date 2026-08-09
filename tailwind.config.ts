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
        canvas: "#0a0c10",
        panel: "#0d0f14",
        edge: "#232730",
        field: "#14171e",
        accent: "#3f7fe0",
        accent2: "#c8672f",
        good: "#4bbf8a",
      },
    },
  },
  plugins: [],
};

export default config;
