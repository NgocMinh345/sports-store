import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#E11D2E",
          dark: "#B3121F",
          light: "#FF4D5E",
        },
        ink: {
          DEFAULT: "#111111",
          soft: "#1A1A1A",
          muted: "#6B7280",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 24px rgba(0, 0, 0, 0.08)",
        "card-hover": "0 16px 40px rgba(0, 0, 0, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
