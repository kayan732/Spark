import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          900: "#0E0E10",
          800: "#141416",
          700: "#1A1A1A",
        },
        bone: "#F5F1EA",
        mute: "#9A9A9A",
        copper: {
          100: "#F1C9A4",
          200: "#E8A876",
          300: "#D4925A",
          400: "#C77B3F",
          500: "#A86A33",
          600: "#8C5A2B",
          700: "#6B441F",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        ultra: "0.42em",
        wide2: "0.18em",
      },
      backgroundImage: {
        "copper-gradient":
          "linear-gradient(135deg,#F1C9A4 0%,#E8A876 25%,#C77B3F 60%,#8C5A2B 100%)",
        "radial-spotlight":
          "radial-gradient(ellipse at top, rgba(232,168,118,0.18) 0%, rgba(14,14,16,0) 55%)",
        "vignette":
          "radial-gradient(ellipse at center, rgba(0,0,0,0) 35%, rgba(0,0,0,0.85) 100%)",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: "0.55", transform: "translateY(0)" },
          "50%": { opacity: "1", transform: "translateY(4px)" },
        },
        floaty: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        pulseGlow: "pulseGlow 2.4s ease-in-out infinite",
        floaty: "floaty 6s ease-in-out infinite",
        shimmer: "shimmer 3s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
