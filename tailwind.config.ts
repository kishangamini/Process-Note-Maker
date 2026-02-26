import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50:  "#EEF1F7",
          100: "#D4DBE9",
          200: "#A9B7D3",
          300: "#7E93BD",
          400: "#5370A7",
          500: "#2C3E70",
          600: "#243464",
          700: "#1B2A4A",
          800: "#142038",
          900: "#0D1526",
        },
        gold: {
          300: "#E8C96E",
          400: "#DDB84E",
          500: "#C9A84C",
          600: "#B59038",
          700: "#9A7828",
        },
        audit: {
          bg:     "#F5F7FA",
          border: "#E2E8F0",
          text:   "#1A202C",
          muted:  "#64748B",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card:    "0 1px 3px 0 rgba(0,0,0,0.08), 0 1px 2px 0 rgba(0,0,0,0.04)",
        modal:   "0 20px 60px -10px rgba(0,0,0,0.25)",
        sidebar: "4px 0 12px -2px rgba(0,0,0,0.1)",
      },
    },
  },
  plugins: [],
};
export default config;
