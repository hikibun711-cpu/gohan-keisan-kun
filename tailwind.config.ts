import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        rice: {
          cream: "#fffaf0",
          peach: "#ffe7d1",
          leaf: "#4b8063",
          tomato: "#c75b39",
          ink: "#2e2a27"
        }
      },
      boxShadow: {
        soft: "0 14px 36px rgba(94, 64, 39, 0.12)"
      }
    }
  },
  plugins: []
};

export default config;
