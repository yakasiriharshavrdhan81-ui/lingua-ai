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
        display: ["var(--font-jakarta)", "var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        brand: {
          50: "#eef4ff",
          100: "#dae6ff",
          200: "#bdd4ff",
          300: "#90b7ff",
          400: "#5c8fff",
          500: "#3566ff",
          600: "#2045f5",
          700: "#1833e1",
          800: "#1a2bb6",
          900: "#1b298f",
          950: "#0b1138",
        },
        violetglow: {
          400: "#a78bfa",
          500: "#8b5cf6",
          600: "#7c3aed",
          700: "#6d28d9",
        },
        cyanglow: {
          300: "#67e8f9",
          400: "#22d3ee",
          500: "#06b6d4",
          600: "#0891b2",
        },
        obsidian: {
          950: "#03050c",
          900: "#060914",
          850: "#0a0f1f",
          800: "#0f162c",
        },
      },
      boxShadow: {
        glass: "0 14px 42px -12px rgba(32, 69, 245, 0.14)",
        "glass-dark": "0 28px 70px -20px rgba(0, 0, 0, 0.85)",
        "glow-blue": "0 0 0 1px rgba(96, 165, 250, 0.35), 0 0 28px rgba(59, 130, 246, 0.45), 0 8px 30px -8px rgba(37, 99, 235, 0.6)",
        "hero-panel": "0 0 0 1px rgba(103, 232, 249, 0.16), 0 0 80px -15px rgba(56, 189, 248, 0.28), 0 32px 80px -24px rgba(0, 0, 0, 0.92)",
        orb: "0 0 40px rgba(59, 130, 246, 0.45), 0 0 85px rgba(34, 211, 238, 0.22), 0 0 115px rgba(139, 92, 246, 0.2)",
        fab: "0 12px 32px -6px rgba(53, 102, 255, 0.6), 0 0 24px rgba(34, 211, 238, 0.35)",
      },
      keyframes: {
        "orb-pulse": {
          "0%, 100%": { transform: "scale(1)", opacity: "0.92" },
          "50%": { transform: "scale(1.06)", opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "float-delayed": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "wave-bar": {
          "0%, 100%": { transform: "scaleY(0.32)" },
          "50%": { transform: "scaleY(1)" },
        },
        "spin-slow": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "orb-pulse": "orb-pulse 3.2s ease-in-out infinite",
        float: "float 4.5s ease-in-out infinite",
        "float-delayed": "float-delayed 5.2s ease-in-out 1.1s infinite",
        shimmer: "shimmer 1.8s linear infinite",
        "wave-bar": "wave-bar 0.9s ease-in-out infinite",
        "spin-slow": "spin-slow 24s linear infinite",
        "slide-up": "slide-up 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards",
      },
    },
  },
  plugins: [],
};

export default config;
