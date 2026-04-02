import tailwindcssAnimate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: "var(--color-brand-bg)",
          surface: "var(--color-brand-surface)",
          muted: "var(--color-brand-muted)",
          accent: "var(--color-brand-accent)",
          accent2: "var(--color-brand-accent2)",
          ink: "var(--color-brand-ink)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "mesh-gradient":
          "radial-gradient(ellipse 80% 60% at 20% 20%, var(--color-brand-accent) 0%, transparent 55%), radial-gradient(ellipse 70% 50% at 85% 10%, var(--color-brand-accent2) 0%, transparent 50%), radial-gradient(ellipse 60% 80% at 50% 100%, rgba(255,255,255,0.06) 0%, transparent 45%)",
        "mesh-light":
          "radial-gradient(ellipse 70% 50% at 15% 0%, rgba(26,60,255,0.07) 0%, transparent 55%), radial-gradient(ellipse 60% 45% at 95% 10%, rgba(232,93,76,0.06) 0%, transparent 50%)",
      },
      animation: {
        "fade-up": "fade-up 0.7s ease-out forwards",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
