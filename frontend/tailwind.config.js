/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        theme: {
          bg: "var(--bg-main)",
          surface: "var(--bg-surface)",
          card: "var(--bg-card)",
          accent: "var(--bg-accent-light)",
          text: "var(--text-main)",
          muted: "var(--text-muted)",
          border: "var(--border-subtle)",
          primary: "var(--color-primary)",
          primaryHover: "var(--color-primary-hover)",
          ai: "var(--color-ai)",
        },
        primary: {
          DEFAULT: "#2563EB",
          hover: "#1D4ED8",
          light: "#E8F0FF",
        },
        ai: {
          DEFAULT: "#0F766E",
          light: "#CCFBF1",
          hover: "#115E59",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)",
        "card-hover": "0 10px 15px -3px rgba(37, 99, 235, 0.08), 0 4px 6px -4px rgba(37, 99, 235, 0.04)",
      },
    },
  },
  plugins: [],
};
