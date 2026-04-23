import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      boxShadow: {
        panel: "0 24px 80px rgba(0, 0, 0, 0.28)",
        glow: "0 0 0 1px rgba(246, 203, 90, 0.26), 0 18px 50px rgba(246, 203, 90, 0.16)"
      },
      colors: {
        graphite: {
          950: "#11110f",
          900: "#191816",
          800: "#24221f",
          700: "#34302b"
        },
        rally: {
          gold: "#f6cb5a",
          blue: "#5aa7ff",
          red: "#d94b44",
          mint: "#46c7a5",
          paper: "#f7f3ea"
        }
      }
    }
  },
  plugins: []
};

export default config;
