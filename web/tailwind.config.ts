import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        pluto: {
          50: "#f0f4ff",
          100: "#e0eaff",
          200: "#c7d7fe",
          300: "#a5bbfc",
          400: "#8196f8",
          500: "#6171f1",
          600: "#4a4fe5",
          700: "#3d3dcb",
          800: "#3234a4",
          900: "#2e3182",
        },
      },
    },
  },
  plugins: [],
};

export default config;
