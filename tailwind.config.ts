import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        emerald: { brand: "#0EA76B", dark: "#0B8A58", soft: "#E7F7EF" },
        sky: { brand: "#38BDF8", soft: "#E8F7FE" },
        orange: { brand: "#FB923C", soft: "#FFF1E6" },
        page: "#F8FAFC",
        ink: "#0F2A3D",
      },
      borderRadius: { xl2: "1.25rem", "3xl": "1.75rem" },
      boxShadow: {
        soft: "0 6px 24px -8px rgba(15, 42, 61, 0.15)",
        lift: "0 12px 32px -10px rgba(14, 167, 107, 0.35)",
      },
      fontFamily: {
        sans: ["var(--font-nunito)", "ui-rounded", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
