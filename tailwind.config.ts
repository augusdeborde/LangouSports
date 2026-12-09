import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        canvas: "#09090B",
        surface: "#111114",
        elevated: "#18181B",
      },
      backgroundImage: {
        "radial-glow":
          "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(16, 185, 129, 0.12), transparent)",
        "card-sheen":
          "linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.0) 100%)",
      },
      keyframes: {
        "score-flash": {
          "0%": {
            boxShadow: "0 0 0 0 rgba(16, 185, 129, 0.7)",
            backgroundColor: "rgba(16, 185, 129, 0.25)",
          },
          "50%": {
            boxShadow: "0 0 24px 4px rgba(16, 185, 129, 0.35)",
            backgroundColor: "rgba(16, 185, 129, 0.15)",
          },
          "100%": {
            boxShadow: "0 0 0 0 rgba(16, 185, 129, 0)",
            backgroundColor: "transparent",
          },
        },
        shimmer: {
          "100%": {
            transform: "translateX(100%)",
          },
        },
      },
      animation: {
        "score-flash": "score-flash 1.8s ease-out",
        shimmer: "shimmer 1.8s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
