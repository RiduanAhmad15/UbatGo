import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // v1.1.0 light-blue theme
        brand: { DEFAULT: "#0284C7", dark: "#075985", soft: "#E8F4FD" },
        sky: { brand: "#38BDF8", soft: "#F0F8FF" },
        orange: { brand: "#F59E0B", soft: "#FFF8EB" },
        page: "#F5F9FD",
        ink: "#0B2540",
      },
      borderRadius: { xl2: "1.25rem", "3xl": "1.5rem" },
      boxShadow: {
        soft: "0 1px 2px rgba(11, 37, 64, 0.04), 0 8px 24px -12px rgba(11, 37, 64, 0.12)",
        lift: "0 10px 28px -12px rgba(2, 132, 199, 0.45)",
      },
      fontFamily: {
        sans: ["\"Inter Variable\"", "Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
