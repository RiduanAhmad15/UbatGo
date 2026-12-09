import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // v2.0.1 dark pastel blue (nurse-scrub) theme
        brand: { DEFAULT: "#4A6B9D", dark: "#2F4C78", soft: "#EAF0F8", 100: "#DCE5F2", 200: "#C3D2E8", 300: "#9DB3D6", 400: "#7290C0" },
        sky: { brand: "#7290C0", soft: "#EEF3FA" },
        orange: { brand: "#F59E0B", soft: "#FFF8EB" },
        page: "#F2F5FA",
        ink: "#1B2B44",
      },
      borderRadius: { xl2: "1.25rem", "3xl": "1.5rem" },
      boxShadow: {
        soft: "0 1px 2px rgba(11, 37, 64, 0.04), 0 8px 24px -12px rgba(11, 37, 64, 0.12)",
        lift: "0 10px 28px -12px rgba(47, 76, 120, 0.45)",
      },
      fontFamily: {
        sans: ["\"Inter Variable\"", "Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
