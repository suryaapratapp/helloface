import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#4DB7D3",
          secondary: "#1E5B7A",
          tint: "#DFF4FA",
          surface: "#F8FBFD",
          page: "#F4F8FB",
          border: "#D7E3EA",
          text: "#163647",
          muted: "#5B7382",
          soft: "#7B92A1",
          success: "#2E9B5F",
          warning: "#E0A63A",
          danger: "#D95A58",
          info: "#2F7EEA"
        }
      },
      boxShadow: {
        soft: "0 12px 32px rgba(15, 79, 103, 0.10)",
        glass: "0 10px 28px rgba(88, 181, 212, 0.14)"
      },
      borderRadius: {
        card: "1.5rem"
      },
      backgroundImage: {
        "hero-glow":
          "radial-gradient(circle at top left, rgba(77,183,211,0.22), rgba(255,255,255,0) 45%), linear-gradient(180deg, rgba(255,255,255,0.98), rgba(234,246,251,0.96))"
      }
    },
  },
  plugins: [],
};

export default config;
