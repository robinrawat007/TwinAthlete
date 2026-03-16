import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/stores/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: "#0EA5E9",
        "brand-dark": "#0369A1",
        accent: "#F59E0B",
        success: "#10B981",
        error: "#EF4444",
        "bg-primary": "#0F172A",
        "bg-secondary": "#1E293B",
        "bg-tertiary": "#334155",
        "text-primary": "#F1F5F9",
        "text-secondary": "#94A3B8",
        "text-muted": "#64748B",
        border: "#334155",
      },
      fontFamily: {
        heading: ["var(--font-syne)", ...defaultTheme.fontFamily.sans],
        body: ["var(--font-dm-sans)", ...defaultTheme.fontFamily.sans],
      },
    },
  },
  plugins: [],
};

export default config;

